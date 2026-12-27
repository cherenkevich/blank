<?php
declare(strict_types=1);

const STATE_DIR = '/var/lib/blank-primitivo';
const PUBLICATION_FILE = STATE_DIR . '/publication.json';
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

function colorRoles(): object
{
    return json_decode(file_get_contents(__DIR__ . '/color-roles.json'), false, 32, JSON_THROW_ON_ERROR);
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

function themeValue(object $color, ?object $fallback = null): string
{
    $opaque = $color->opacity === null || $color->opacity === 100;
    if ($fallback && !$opaque) {
        $fallback = (object) ['primitive' => $fallback->primitive, 'opacity' => null];
    }
    $base = 'var(' . cssName($color->primitive) . ($fallback ? ', ' . themeValue($fallback) : '') . ')';
    return $opaque ? $base : 'color-mix(in srgb, ' . $base . ' ' . $color->opacity . '%, transparent)';
}

function normalizeThemes(?object $themes): ?object
{
    if ($themes === null) return null;

    $architecture = colorRoles();
    $roleVersion = $architecture->roleVersion ?? null;
    $savedVersion = $themes->roleVersion ?? 0;
    // Deployment may briefly pair the new API with the previous role catalog.
    $migrations = $architecture->roleMigrations ?? [1 => $architecture->renamedRoles ?? new stdClass()];
    foreach ($themes->colors as $entries) {
        foreach ($migrations as $version => $renames) {
            if ((int) $version <= $savedVersion) continue;
            $saved = clone $entries;
            foreach (array_keys(get_object_vars($renames)) as $previous) {
                unset($entries->{$previous});
            }
            foreach ($renames as $previous => $role) {
                if (isset($saved->{$previous})) $entries->{$role} = $saved->{$previous};
            }
        }
        foreach ($architecture->legacyRoles as $legacy => $restoredRoles) {
            if (!isset($entries->{$legacy})) continue;
            foreach ($restoredRoles as $role) {
                $entries->{$role} ??= $entries->{$legacy};
            }
            unset($entries->{$legacy});
        }
        foreach ($entries as $role => $color) {
            if (isRetiredPrimitive($color->primitive)) unset($entries->{$role});
        }
    }
    if ($roleVersion !== null) $themes->roleVersion = $roleVersion;
    return $themes;
}

function publishedCss(?object $palette, ?object $themes): string
{
    $architecture = colorRoles();
    $css = ":root {\n";
    foreach (($palette->palette ?? new stdClass()) as $name => $hex) {
        $css .= '  ' . cssName($name) . ': ' . hexToOklchCss($hex) . ";\n";
    }
    $css .= "}\n";
    foreach ($architecture->modes as $mode) {
        $selector = '[data-theme="' . strtolower($mode->name) . '"]';
        if ($mode->modeId === $architecture->defaultModeId) $selector = ':root:not([data-theme]), ' . $selector;
        $css .= "$selector {\n";
        foreach (($themes->colors->{$mode->modeId} ?? new stdClass()) as $role => $color) {
            $baseline = $architecture->roles->{$role}->{$mode->modeId} ?? null;
            if (!$baseline) continue;
            $css .= '  ' . cssName($role) . ': ' . themeValue($color, $baseline) . ";\n";
        }
        $css .= "}\n";
    }

    return $css;
}

function replyCss(?object $publication): never
{
    $css = $publication->css ?? '';
    header('Content-Type: text/css; charset=utf-8');
    header('Cache-Control: no-cache');
    header('X-Content-Type-Options: nosniff');
    $hash = $publication->hash ?? hash('sha256', '');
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

function validThemeColors(mixed $colors, ?object $palette, ?object $previous): bool
{
    if (!is_object($colors)) return false;
    $architecture = colorRoles();
    $primitives = array_fill_keys(array_merge($architecture->primitives,
        array_keys(get_object_vars($palette->palette ?? new stdClass()))), true);
    $modes = array_column($architecture->modes, 'modeId');
    foreach ($colors as $mode => $entries) {
        if (!in_array($mode, $modes, true) || !is_object($entries)) return false;
        foreach ($entries as $token => $color) {
            if (!isset($architecture->roles->{$token}) || !is_object($color)
                || count(get_object_vars($color)) !== 2 || !property_exists($color, 'opacity')
                || !is_string($color->primitive ?? null)
                || !preg_match('~^color/(?:base/(?:black|white)|[a-z0-9]+(?:-[a-z0-9]+)*/(?:50|[1-9]00|950))$~D', $color->primitive)) return false;
            if (!isset($primitives[$color->primitive])
                && $color->primitive !== ($previous->{$mode}->{$token}->primitive ?? null)) return false;
            $opacity = $color->opacity;
            if ($opacity !== null && (!is_int($opacity) || $opacity < 0 || $opacity > 100)) return false;
        }
    }
    return true;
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

function rememberPublication(string $pinHash, int $now): void
{
    $expires = (string) ($now + PUBLICATION_SESSION_SECONDS);
    setcookie(PUBLICATION_COOKIE, $expires . '.' . publicationSignature($expires, $pinHash), [
        'expires' => (int) $expires,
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

function savePublication(?object $palette, ?object $themes, ?object $radii = null): void
{
    $css = publishedCss($palette, $themes);
    if ($radii !== null) {
        $css .= ":root {\n";
        if (isset($radii->smoothing)) $css .= "  --blank-corner-smoothing: {$radii->smoothing};\n";
        foreach ($radii->shapes as $key => $mode) {
            $value = match ($mode) { 'none' => '0px', 'full' => 'var(--blank-radius-full)', default => 'initial' };
            $css .= "  --blank-shape-$key: $value;\n";
        }
        $css .= "}\n";
    }
    $snapshot = ['radii' => $radii, 'palette' => $palette, 'themes' => $themes, 'css' => $css, 'hash' => hash('sha256', $css)];
    $pending = tempnam(STATE_DIR, 'publish-');
    if ($pending === false) throw new RuntimeException('Cannot create publication file.');
    try {
        if (file_put_contents($pending, json_encode($snapshot, JSON_THROW_ON_ERROR)) === false
            || !rename($pending, PUBLICATION_FILE)) {
            throw new RuntimeException('Cannot save publication file.');
        }
    } finally {
        if (is_file($pending)) unlink($pending);
    }
}

function publicationLock()
{
    $lock = fopen(STATE_DIR . '/publish.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Cannot acquire publication lock.');
    return $lock;
}

if (PHP_SAPI === 'cli' && ($argv[1] ?? '') === '--migrate-publication') {
    // Bootstrap the snapshot once when upgrading from the two legacy state files.
    $lock = publicationLock();
    if (!is_file(PUBLICATION_FILE)) {
        $palette = normalizePalette(loadState(STATE_DIR . '/palette.json'));
        $themes = normalizeThemes(loadState(STATE_DIR . '/themes.json'));
        if ($palette !== null || $themes !== null) savePublication($palette, $themes);
    }
    exit;
}

try {
    $isRadii = ($_GET['collection'] ?? '') === 'radii';
    $isThemes = ($_GET['collection'] ?? '') === 'themes';
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $publication = loadState(PUBLICATION_FILE);
        if (($_GET['format'] ?? '') === 'css') replyCss($publication);
        if ($isRadii) reply(200, $publication->radii ?? null);
        reply(200, $isThemes
            ? normalizeThemes($publication->themes ?? null)
            : normalizePalette($publication->palette ?? null));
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
    if (!$remembered) {
        verifyPublicationPin($request->pin ?? null, $pinHash, $now);
    }
    $publication = loadState(PUBLICATION_FILE);
    $previousPalette = normalizePalette($publication->palette ?? null);
    $previousThemes = normalizeThemes($publication->themes ?? null);
    $previousRadii = $publication->radii ?? null;
    $current = $isRadii ? $previousRadii : ($isThemes ? $previousThemes : $previousPalette);
    if (($request->revision ?? null) !== ($current->revision ?? null)) {
        if ($isRadii) reply(409, ['error' => 'Radii changed on another device. Reset to load the latest version.']);
        reply(409, ['error' => $isThemes
            ? 'Themes changed on another device. Reset to load the latest version.'
            : 'The shared palette changed on another device. Reopen Primitives before publishing.']);
    }

    if ($isRadii) {
        $shapes = $request->shapes ?? null;
        $defaults = json_decode(file_get_contents(__DIR__ . '/radii-defaults.json'), true, 32, JSON_THROW_ON_ERROR);
        if (!is_object($shapes) || count((array) $shapes) !== count($defaults)) reply(400, ['error' => 'Invalid radii.']);
        foreach ($defaults as $key => $_) {
            if (!in_array($shapes->$key ?? null, ['none', 'auto', 'full'], true)) reply(400, ['error' => 'Invalid radius mode.']);
        }
        $smoothing = $request->smoothing ?? null;
        if ((!is_int($smoothing) && !is_float($smoothing)) || $smoothing < 1 || $smoothing > 2
            || round($smoothing, 2) != $smoothing) reply(400, ['error' => 'Invalid smoothing.']);
        $payload = ['shapes' => $shapes, 'smoothing' => $smoothing];
    } elseif ($isThemes) {
        $roleVersion = colorRoles()->roleVersion ?? null;
        if ($roleVersion !== null && ($request->roleVersion ?? null) !== $roleVersion) {
            reply(409, ['error' => 'Theme roles changed. Reload Themes before publishing.']);
        }
        $colors = $request->colors ?? null;
        if (!validThemeColors($colors, $previousPalette, $current->colors ?? null)) reply(400, ['error' => 'Invalid theme colors.']);
        $payload = ['colors' => $colors, 'roleVersion' => $roleVersion];
    } else {
        $recipe = $request->recipe ?? null;
        $palette = $request->palette ?? null;
        if (!is_object($recipe) || ($recipe->version ?? null) !== 1
            || !is_string($recipe->brand ?? null) || !preg_match('/^#[a-f0-9]{6}$/iD', $recipe->brand)
            || !validPalette($palette)) reply(400, ['error' => 'Invalid recipe or color primitives.']);
        $payload = ['recipe' => $recipe, 'palette' => $palette];
    }

    $next = ['revision' => bin2hex(random_bytes(16))] + $payload;
    savePublication(($isThemes || $isRadii) ? $previousPalette : (object) $next,
        $isThemes ? (object) $next : $previousThemes, $isRadii ? (object) $next : $previousRadii);
    if (!$remembered) rememberPublication($pinHash, $now);
    reply(200, $next);
} catch (Throwable $error) {
    error_log('Blank color tokens: ' . $error->getMessage());
    reply(500, ['error' => 'Could not access saved color tokens.']);
}
