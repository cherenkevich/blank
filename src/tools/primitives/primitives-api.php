<?php
declare(strict_types=1);

const STATE_DIR = '/var/lib/blank-primitivo';
require_once __DIR__ . '/font-publication.php';
const SETTINGS_FILE = STATE_DIR . '/settings.json';
const MAX_BODY = 192000;
const PUBLICATION_COOKIE = '__Host-blank-publication';
const PUBLICATION_SESSION_SECONDS = 365 * 24 * 60 * 60;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function reply(int $status, mixed $value): never
{
    http_response_code($status);
    echo json_encode($value, JSON_THROW_ON_ERROR);
    exit;
}

function loadState(string $file): ?object
{
    return is_file($file) ? json_decode(file_get_contents($file), false, 32, JSON_THROW_ON_ERROR) : null;
}

function isRetiredPrimitive(string $name): bool
{
    return preg_match('~^color/(?:cyan|purple|pink)/~', $name) === 1;
}

function normalizePalette(?object $state): ?object
{
    foreach (($state->palette ?? new stdClass()) as $name => $hex) {
        if (isRetiredPrimitive($name)) unset($state->palette->{$name});
    }
    return $state;
}

function validPalette(mixed $palette): bool
{
    if (!is_object($palette)) return false;
    $colors = get_object_vars($palette);
    if (count($colors) < 1 || count($colors) > 1320) return false;
    foreach ($colors as $name => $hex) {
        if (isRetiredPrimitive($name) || !preg_match('~^color/(?!base/)[a-z0-9]+(?:-[a-z0-9]+)*/(?:50|[1-9]00|950)$~D', $name)
            || !is_string($hex) || !preg_match('/^#[a-f0-9]{6}$/iD', $hex)) return false;
    }
    return true;
}

function cssName(string $name): string
{
    return '--blank-' . str_replace('/', '-', $name);
}

function hexToOklchCss(string $hex): string
{
    // Keep the CSS conversion in sync with the local workspace's palette engine.
    [$r, $g, $b] = array_map(static function (string $pair): float {
        $channel = hexdec($pair) / 255;
        return $channel <= 0.04045 ? $channel / 12.92 : (($channel + 0.055) / 1.055) ** 2.4;
    }, str_split(substr($hex, 1), 2));

    $l = (0.4122214708 * $r + 0.5363325363 * $g + 0.0514459929 * $b) ** (1 / 3);
    $m = (0.2119034982 * $r + 0.6806995451 * $g + 0.1073969566 * $b) ** (1 / 3);
    $s = (0.0883024619 * $r + 0.2817188376 * $g + 0.6299787005 * $b) ** (1 / 3);
    $lightness = 0.2104542553 * $l + 0.793617785 * $m - 0.0040720468 * $s;
    $a = 1.9779984951 * $l - 2.428592205 * $m + 0.4505937099 * $s;
    $b = 0.0259040371 * $l + 0.7827717662 * $m - 0.808675766 * $s;
    $chroma = round(hypot($a, $b), 7);
    $hue = $chroma ? fmod(round(fmod(rad2deg(atan2($b, $a)) + 360, 360), 4), 360) : 0;
    $decimal = static fn (float $value, int $places): string =>
        rtrim(rtrim(number_format($value, $places, '.', ''), '0'), '.');

    return 'oklch(' . $decimal($lightness * 100, 5) . '% ' . $decimal($chroma, 7) . ' ' . $decimal($hue, 4) . ')';
}

function normalizeThemes(?object $themes): ?object
{
    if ($themes === null) return null;

    $savedVersion = $themes->roleVersion ?? 0;
    $migrations = [
        1 => [
            'color/bg/neutral-secondary' => 'color/bg/neutral-tertiary',
            'color/bg/neutral-secondary-dark' => 'color/bg/neutral-secondary',
            'color/bg-active/neutral-secondary' => 'color/bg-active/neutral-tertiary',
            'color/bg-active/neutral-secondary-dark' => 'color/bg-active/neutral-secondary',
        ],
        2 => ['color/bg/neutral-secondary-focus' => 'color/bg/neutral-focus'],
    ];
    $legacy = [
        'color/static/black' => ['color/static/content/black', 'color/static/bg/black'],
        'color/static/white' => ['color/static/content/white', 'color/static/bg/white']
    ];
    foreach ($themes->colors as $entries) {
        foreach ($migrations as $version => $renames) {
            if ((int) $version <= $savedVersion) continue;
            $saved = clone $entries;
            foreach (array_keys($renames) as $previous) {
                unset($entries->{$previous});
            }
            foreach ($renames as $previous => $role) {
                if (isset($saved->{$previous})) $entries->{$role} = $saved->{$previous};
            }
        }
        foreach ($legacy as $oldName => $restoredRoles) {
            if (!isset($entries->{$oldName})) continue;
            foreach ($restoredRoles as $role) {
                $entries->{$role} ??= $entries->{$oldName};
            }
            unset($entries->{$oldName});
        }
        $pageIsland = 'color/layer/island-page';
        $floatingIsland = 'color/layer/island-floating';
        $island = 'color/layer/island';
        if (isset($entries->{$pageIsland}) || isset($entries->{$floatingIsland})) {
            $entries->{$island} ??= $entries->{$pageIsland} ?? $entries->{$floatingIsland};
            unset($entries->{$pageIsland}, $entries->{$floatingIsland});
        }
        foreach ($entries as $role => $color) {
            if (isRetiredPrimitive($color->primitive)) unset($entries->{$role});
        }
    }
    if ($savedVersion < 3) {
        $role = 'color/layer/floating';
        $light = $themes->colors->{'407:0'} ?? null;
        $dark = $themes->colors->{'414:0'} ?? null;
        $previous = $light->{$role} ?? null;
        if ($light && ($previous->primitive ?? null) === 'color/base/white'
            && in_array($previous->opacity ?? null, [null, 100], true)) {
            $light->{$role} = $dark->{$role} ?? (object) ['primitive' => 'color/neutral/900', 'opacity' => null];
        }
    }
    return $themes;
}

const MODES = ['407:0' => 'light', '414:0' => 'dark'];
const ROLE_VERSION = 4;

function bundled(string $name): string
{
    $css = file_get_contents(__DIR__ . "/$name.css");
    if (!$css) throw new RuntimeException("Missing $name stylesheet.");
    return $css;
}

function paletteSheet(object $palette): string
{
    if (!validPalette($palette)) throw new RuntimeException('Invalid palette.');
    $css = ":root {\n";
    foreach ($palette as $name => $hex) {
        $css .= '  ' . cssName($name) . ': ' . hexToOklchCss($hex) . ";\n";
    }
    return $css . "}\n";
}

function themeSheet(object $colors, string $palette, bool $migration = false): string
{
    $template = bundled('themes');
    $primitives = bundled('primitives') . $palette;
    $css = '';
    if (!$migration && count((array) $colors) !== count(MODES)) throw new InvalidArgumentException();
    foreach (MODES as $id => $mode) {
        $selector = '[data-theme="' . $mode . '"]';
        $body = explode('}', explode("$selector {", $template)[1])[0];
        preg_match_all('/^  (--blank-color-[a-z0-9-]+): ([^;]+);/m', $body, $matches);
        $values = array_combine($matches[1], $matches[2]);
        $entries = $colors->$id ?? ($migration ? new stdClass() : null);
        if (!$values || !is_object($entries) || (!$migration && count((array) $entries) !== count($values))) {
            throw new InvalidArgumentException();
        }
        $used = [];
        foreach ($entries as $role => $color) {
            $key = cssName($role);
            if (!isset($values[$key]) || isset($used[$key]) || !is_object($color)
                || !is_string($color->primitive ?? null) || !property_exists($color, 'opacity')
                || !preg_match('~^color/(?:base/(?:white|black)|[a-z0-9]+(?:-[a-z0-9]+)*/(?:50|[1-9]00|950))$~D', $color->primitive)
                || ($color->opacity !== null && (!is_int($color->opacity) || $color->opacity < 0 || $color->opacity > 100))) {
                throw new InvalidArgumentException();
            }
            $used[$key] = true;
            $ref = cssName($color->primitive);
            if (!str_contains($primitives, "$ref:")) {
                if ($migration) continue;
                throw new InvalidArgumentException();
            }
            $values[$key] = $color->opacity === null || $color->opacity === 100
                ? "var($ref)" : "color-mix(in srgb, var($ref) {$color->opacity}%, transparent)";
        }
        if ($mode === 'light') $css .= ':root:not([data-theme]), ';
        $css .= "$selector {\n";
        foreach ($values as $key => $value) $css .= "  $key: $value;\n";
        $css .= "}\n";
    }
    return $css;
}

function radiiSheet(object $shapes, mixed $smoothing, mixed $scale, bool $migration = false): string
{
    if ((!is_int($smoothing) && !is_float($smoothing)) || $smoothing < 1 || $smoothing > 2
        || round($smoothing, 2) != $smoothing) throw new InvalidArgumentException();
    if (!is_int($scale) || $scale < 0 || $scale > 200) throw new InvalidArgumentException();
    $css = preg_replace('/--blank-radius-scale: [^;]+;/', "--blank-radius-scale: $scale;", bundled('radii'));
    preg_match_all('/--blank-shape-([a-z-]+):/', $css, $matches);
    if (!$matches[1] || (!$migration && count((array) $shapes) !== count($matches[1]))) throw new InvalidArgumentException();
    $css = preg_replace('/--blank-corner-smoothing: [^;]+;/', "--blank-corner-smoothing: $smoothing;", $css);
    foreach ($matches[1] as $key) {
        if ($migration && !isset($shapes->$key)) continue;
        $value = match ($shapes->$key ?? null) {
            'none' => '0px', 'auto' => 'initial', 'full' => 'var(--blank-radius-full)', default => throw new InvalidArgumentException(),
        };
        $css = preg_replace("/--blank-shape-$key: [^;]+;/", "--blank-shape-$key: $value;", $css);
    }
    return $css;
}

function replyCss(string $css): never
{
    header('Content-Type: text/css; charset=utf-8');
    header('Cache-Control: no-cache');
    header('X-Content-Type-Options: nosniff');
    $hash = hash('sha256', $css);
    header('ETag: "' . $hash . '"');
    header('Vary: Accept-Encoding');
    foreach (explode(',', $_SERVER['HTTP_IF_NONE_MATCH'] ?? '') as $clientTag) {
        $clientTag = trim($clientTag);
        // Apache adds a suffix when it compresses the stylesheet.
        if (preg_match('/^(?:W\/)?"' . $hash . '(?:-gzip)?"$/D', $clientTag)) {
            header('ETag: ' . $clientTag);
            http_response_code(304);
            exit;
        }
    }
    echo $css;
    exit;
}

function publicationSignature(string $expires, string $pinHash): string
{
    return hash_hmac('sha256', PUBLICATION_COOKIE . ':' . $expires, $pinHash);
}

function hasPublicationSession(string $pinHash, int $now): bool
{
    $cookie = $_COOKIE[PUBLICATION_COOKIE] ?? '';
    if (!is_string($cookie) || !preg_match('/^([0-9]{1,12})\.([a-f0-9]{64})$/D', $cookie, $matches)) {
        return false;
    }
    [, $expires, $signature] = $matches;
    return (int) $expires > $now && hash_equals(publicationSignature($expires, $pinHash), $signature);
}

function rememberPublication(string $pinHash, int $now, bool $clear = false): void
{
    $expires = (string) ($now + PUBLICATION_SESSION_SECONDS);
    setcookie(PUBLICATION_COOKIE, $clear ? '' : $expires . '.' . publicationSignature($expires, $pinHash), [
        'expires' => $clear ? 1 : (int) $expires,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function verifyPublicationPin(mixed $pin, string $pinHash, int $now): void
{
    if ($pin === null) {
        reply(401, ['error' => 'Enter the four-digit publication PIN.']);
    }
    if (!is_string($pin) || !preg_match('/^[0-9]{4}$/D', $pin)) {
        reply(403, ['error' => 'Enter the four-digit publication PIN.']);
    }
    $attemptsFile = STATE_DIR . '/pin-attempts.json';
    $attempts = is_file($attemptsFile)
        ? json_decode(file_get_contents($attemptsFile), true, 8, JSON_THROW_ON_ERROR)
        : [];
    $attempts = array_values(array_filter($attempts, static fn(int $attempt): bool => $attempt > $now - 300));
    if (count($attempts) >= 5) {
        header('Retry-After: ' . ($attempts[0] + 300 - $now));
        reply(429, ['error' => 'Too many PIN attempts. Try again in a few minutes.']);
    }
    if (!password_verify($pin, $pinHash)) {
        $attempts[] = $now;
        if (file_put_contents($attemptsFile, json_encode($attempts, JSON_THROW_ON_ERROR)) === false) {
            throw new RuntimeException('Cannot record publication PIN attempt.');
        }
        reply(403, ['error' => 'Incorrect publication PIN.']);
    }
}

// The manifest is the commit point. Under the publication lock readers see
// either the previous complete set of stylesheets or the new one.
function replaceFile(string $file, string $data): void
{
    $pending = tempnam(STATE_DIR, 'publish-');
    if ($pending === false) throw new RuntimeException('Cannot stage publication.');
    try {
        if (file_put_contents($pending, $data) !== strlen($data) || !rename($pending, $file)) {
            throw new RuntimeException('Cannot save publication.');
        }
    } finally {
        if (is_file($pending)) unlink($pending);
    }
}

function sheetPath(string $name, string $revision): string
{
    if (!preg_match('/^[a-f0-9]{32}$/D', $revision)) throw new RuntimeException('Invalid revision.');
    return STATE_DIR . "/$name-$revision.css";
}

function readCollection(object $settings, string $name): object
{
    $meta = $settings->$name;
    $css = file_get_contents(sheetPath($name, $meta->revision));
    if (!$css) throw new RuntimeException("Missing published $name.");
    return (object) ['css' => $css, ...(array) $meta];
}

function commitSheets(object $settings, array $sheets): object
{
    $obsolete = [];
    foreach ($sheets as $name => $css) {
        if (isset($settings->$name->revision)) $obsolete[] = sheetPath($name, $settings->$name->revision);
        $revision = bin2hex(random_bytes(16));
        replaceFile(sheetPath($name, $revision), $css);
        $settings->$name->revision = $revision;
    }
    replaceFile(SETTINGS_FILE, json_encode($settings, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT));
    foreach ($obsolete as $file) if (is_file($file)) unlink($file);
    return $settings;
}

function paletteSettings(object $recipe, object $palette): object
{
    $ramps = [];
    foreach ($palette as $name => $_) $ramps[explode('/', $name)[1]] = true;
    return (object) ['recipe' => $recipe, 'activeRamps' => array_map('strval', array_keys($ramps))];
}

function loadSettings(): object
{
    $settings = loadState(SETTINGS_FILE);
    if ($settings) return $settings;

    // One-time import. Do not copy token values into the new manifest.
    $old = loadState(STATE_DIR . '/publication.json');
    $palette = normalizePalette($old ? ($old->palette ?? null) : loadState(STATE_DIR . '/palette.json'));
    $themes = normalizeThemes($old ? ($old->themes ?? null) : loadState(STATE_DIR . '/themes.json'));
    $radii = $old->radii ?? null;
    $settings = loadState(__DIR__ . '/settings.json');
    $settings->themes = new stdClass();
    $settings->radii = new stdClass();
    if ($palette) {
        $settings->primitives = paletteSettings($palette->recipe, $palette->palette);
        $primitiveCss = paletteSheet($palette->palette);
    } else {
        preg_match_all('/^  --blank-color-[a-z0-9-]+-\d+: [^;]+;/m', bundled('primitives'), $lines);
        $primitiveCss = ":root {\n" . implode("\n", $lines[0]) . "\n}\n";
    }
    return commitSheets($settings, [
        'primitives' => $primitiveCss,
        'themes' => themeSheet($themes->colors ?? new stdClass(), $primitiveCss, true),
        'radii' => $radii ? radiiSheet($radii->shapes, $radii->smoothing ?? 1.25, $radii->scale ?? 100, true) : bundled('radii'),
    ]);
}

function publicationLock()
{
    $lock = fopen(STATE_DIR . '/publish.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Cannot acquire publication lock.');
    return $lock;
}

if (PHP_SAPI === 'cli' && ($argv[1] ?? '') === '--migrate-publication') {
    $lock = publicationLock();
    loadSettings();
    exit;
}

try {
    $name = match ($_GET['collection'] ?? '') {
        'themes' => 'themes', 'radii' => 'radii', '' => 'primitives', 'session' => 'session',
        'bookmarks' => 'bookmarks', 'fonts' => 'fonts', default => reply(400, ['error' => 'Unknown collection.']),
    };
    if (!in_array($name, ['session', 'bookmarks'], true) && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $lock = publicationLock();
        if ($name === 'fonts') readFonts($lock);
        $settings = loadSettings();
        if (($_GET['format'] ?? '') === 'css') {
            $css = '';
            foreach (['primitives', 'themes', 'radii'] as $collection) $css .= readCollection($settings, $collection)->css;
            replyCss($css);
        }
        reply(200, readCollection($settings, $name));
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        header('Allow: GET, POST');
        reply(405, ['error' => 'Method not allowed.']);
    }
    if (($_SERVER['HTTP_ORIGIN'] ?? '') !== 'https://blank.cherenkevich.com'
        || ($_SERVER['CONTENT_TYPE'] ?? '') !== 'application/json') {
        reply(403, ['error' => 'Publish from Blank Storybook.']);
    }
    $body = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
    if (strlen($body) > MAX_BODY) reply(413, ['error' => 'The request is too large.']);
    try {
        $request = json_decode($body, false, 32, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        reply(400, ['error' => 'Invalid request.']);
    }
    $lock = publicationLock();
    $pinHash = trim(@file_get_contents(STATE_DIR . '/publication-pin.hash') ?: '');
    if ($pinHash === '') {
        reply(503, ['error' => 'Publication PIN is unavailable.']);
    }
    $now = time();
    $remembered = hasPublicationSession($pinHash, $now);
    if ($name === 'fonts') {
        if (!$remembered) reply(401, ['error' => 'Sign in to publish fonts.']);
        publishFont($request);
    }
    if ($name === 'bookmarks') {
        if (!$remembered) reply(401, ['error' => 'Sign in to sync favorites.']);
        $file = STATE_DIR . '/font-bookmarks.json';
        $saved = loadState($file);
        $keys = array_fill_keys($saved->bookmarks ?? [], true);
        foreach (['add', 'remove'] as $action) {
            $changes = $request->$action ?? null;
            if (!is_array($changes)) reply(400, ['error' => 'Expected bookmark list.']);
            foreach ($changes as $key) {
                $pair = is_string($key) ? json_decode($key) : null;
                if (!is_array($pair) || count($pair) !== 2 || !is_string($pair[0]) || !is_string($pair[1])) {
                    reply(400, ['error' => 'Invalid font bookmark.']);
                }
                if ($action === 'add') $keys[$key] = true;
                else unset($keys[$key]);
            }
        }
        $result = ['bookmarks' => array_keys($keys)];
        if ($result['bookmarks'] !== ($saved->bookmarks ?? [])) {
            replaceFile($file, json_encode($result, JSON_THROW_ON_ERROR));
        }
        reply(200, $result);
    }
    if ($name === 'session') {
        if (($request->action ?? '') === 'logout') {
            if ($remembered) rememberPublication($pinHash, $now, true);
            reply(200, ['result' => $remembered ? 'signedOut' : 'pinRequired']);
        }
        if (($request->action ?? '') !== 'login') reply(400, ['error' => 'Unknown session action.']);
        verifyPublicationPin($request->pin ?? null, $pinHash, $now);
        rememberPublication($pinHash, $now);
        reply(200, ['result' => 'signedIn']);
    }
    if (!$remembered) {
        verifyPublicationPin($request->pin ?? null, $pinHash, $now);
    }
    $settings = loadSettings();
    if (($request->revision ?? null) !== $settings->$name->revision) {
        reply(409, ['error' => 'Settings changed on another device. Reset to load the latest version.']);
    }
    try {
        if ($name === 'radii') {
            if (!is_object($request->shapes ?? null)) throw new InvalidArgumentException();
            $css = radiiSheet($request->shapes, $request->smoothing ?? null, $request->scale ?? 100);
        } elseif ($name === 'themes') {
            if (($request->roleVersion ?? null) !== ROLE_VERSION) {
                reply(409, ['error' => 'Theme roles changed. Reload Themes before publishing.']);
            }
            if (!is_object($request->colors ?? null)) throw new InvalidArgumentException();
            $css = themeSheet($request->colors, readCollection($settings, 'primitives')->css);
        } else {
            $recipe = $request->recipe ?? null;
            $palette = $request->palette ?? null;
            if (!is_object($recipe) || ($recipe->version ?? null) !== 1
                || !is_string($recipe->brand ?? null) || !preg_match('/^#[a-f0-9]{6}$/iD', $recipe->brand)
                || !validPalette($palette)) throw new InvalidArgumentException();
            $css = paletteSheet($palette);
            $previous = readCollection($settings, 'primitives');
            $settings->primitives = paletteSettings($recipe, $palette);
            $settings->primitives->revision = $previous->revision;
            // Keep a removed custom scale available while a role still references it.
            $themes = readCollection($settings, 'themes')->css;
            preg_match_all('/^  (--blank-color-[a-z0-9-]+-\d+): [^;]+;/m', $previous->css, $lines);
            $retained = [];
            foreach ($lines[1] as $i => $key) {
                if (str_contains($themes, "var($key)") && !str_contains($css, "$key:")) $retained[] = $lines[0][$i];
            }
            if ($retained) $css .= ":root {\n" . implode("\n", $retained) . "\n}\n";
        }
    } catch (InvalidArgumentException) {
        reply(400, ['error' => 'Invalid token settings.']);
    }
    commitSheets($settings, [$name => $css]);
    if (!$remembered) rememberPublication($pinHash, $now);
    reply(200, readCollection($settings, $name));
} catch (Throwable $error) {
    error_log('Blank color tokens: ' . $error->getMessage());
    reply(500, ['error' => 'Could not access saved color tokens.']);
}
