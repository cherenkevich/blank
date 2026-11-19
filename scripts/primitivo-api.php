<?php
declare(strict_types=1);

const STATE_DIR = '/var/lib/blank-primitivo';
const MAX_BODY = 192000;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function reply(int $status, mixed $value): never
{
    http_response_code($status);
    echo json_encode($value, JSON_THROW_ON_ERROR);
    exit;
}

function loadPalette(): ?object
{
    $file = STATE_DIR . '/palette.json';
    return is_file($file) ? json_decode(file_get_contents($file), false, 32, JSON_THROW_ON_ERROR) : null;
}

function validPalette(mixed $palette): bool
{
    if (!is_object($palette)) return false;
    $colors = get_object_vars($palette);
    if (count($colors) < 1 || count($colors) > 1320) return false;
    foreach ($colors as $name => $hex) {
        if (!preg_match('~^color/(?!base/)[a-z0-9]+(?:-[a-z0-9]+)*/(?:50|[1-9]00|950)$~D', $name)
            || !is_string($hex) || !preg_match('/^#[a-f0-9]{6}$/iD', $hex)) return false;
    }
    return true;
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') reply(200, loadPalette());
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        header('Allow: GET, POST');
        reply(405, ['error' => 'Method not allowed.']);
    }
    if (($_SERVER['HTTP_ORIGIN'] ?? '') !== 'https://blank.cherenkevich.com'
        || ($_SERVER['CONTENT_TYPE'] ?? '') !== 'application/json') {
        reply(403, ['error' => 'Publish from Blank Storybook.']);
    }
    $body = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
    if (strlen($body) > MAX_BODY) reply(413, ['error' => 'The palette is too large.']);
    try {
        $request = json_decode($body, false, 32, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        reply(400, ['error' => 'Invalid palette request.']);
    }
    $recipe = $request->recipe ?? null;
    $palette = $request->palette ?? null;
    if (!is_object($recipe) || ($recipe->version ?? null) !== 1
        || !is_string($recipe->brand ?? null) || !preg_match('/^#[a-f0-9]{6}$/iD', $recipe->brand)
        || !validPalette($palette)) reply(400, ['error' => 'Invalid recipe or color primitives.']);

    $lock = fopen(STATE_DIR . '/publish.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Cannot acquire palette lock.');
    $current = loadPalette();
    if (($request->revision ?? null) !== ($current->revision ?? null)) {
        reply(409, ['error' => 'The shared palette changed on another device. Reopen Primitives before publishing.']);
    }

    $next = ['revision' => bin2hex(random_bytes(16)), 'recipe' => $recipe, 'palette' => $palette];
    $pending = tempnam(STATE_DIR, 'palette-');
    if ($pending === false) throw new RuntimeException('Cannot create palette file.');
    try {
        if (file_put_contents($pending, json_encode($next, JSON_THROW_ON_ERROR)) === false
            || !rename($pending, STATE_DIR . '/palette.json')) {
            throw new RuntimeException('Cannot save palette file.');
        }
    } finally {
        if (is_file($pending)) unlink($pending);
    }
    reply(200, $next);
} catch (Throwable $error) {
    error_log('Blank Primitives: ' . $error->getMessage());
    reply(500, ['error' => 'Could not access the shared palette.']);
}
