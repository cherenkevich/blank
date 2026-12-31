<?php
declare(strict_types=1);

// Called under the publication lock. Only the manifest exposes files to readers.
const FONT_ROLES = ['Display' => 2, 'Body' => 3, 'Accent' => 1, 'Mono' => 1];
const FONT_DIR = STATE_DIR . '/fonts';
const FONT_MANIFEST = STATE_DIR . '/fonts.json';

function activeFonts(object $roles): array
{
    $ids = [];
    foreach ($roles as $assignment) {
        foreach ($assignment->choices as $choice) $ids[$choice->id] = true;
    }
    return $ids;
}

function readFonts($lock): never
{
    $roles = loadState(FONT_MANIFEST) ?? new stdClass();
    $id = $_GET['asset'] ?? null;
    if ($id === null) {
        $pin = trim(@file_get_contents(STATE_DIR . '/publication-pin.hash') ?: '');
        reply(200, ['roles' => $roles, 'publisher' => $pin !== '' && hasPublicationSession($pin, time())]);
    }
    if (!is_string($id) || !isset(activeFonts($roles)[$id])) reply(404, ['error' => 'Unknown font.']);
    $file = fopen(FONT_DIR . "/$id", 'rb');
    if (!$file) throw new RuntimeException('Missing assigned font.');
    header('Content-Type: application/octet-stream');
    header('X-Content-Type-Options: nosniff');
    header('Cross-Origin-Resource-Policy: same-origin');
    header('Cache-Control: private, max-age=31536000, immutable');
    flock($lock, LOCK_UN);
    fpassthru($file);
    exit;
}

function publishFont(mixed $request): never
{
    $role = $request->role ?? '';
    if (!is_string($role) || !isset(FONT_ROLES[$role])) reply(400, ['error' => 'Invalid role.']);
    $slots = FONT_ROLES[$role];
    $prefix = STATE_DIR . "/upload-$role-";
    foreach (glob(STATE_DIR . '/upload-*-*') as $staged) {
        if (preg_match('/^upload-(Display|Body|Accent|Mono)-[0-2]$/D', basename($staged))
            && filemtime($staged) < time() - 3600) unlink($staged);
    }
    // One bounded staging slot per weight, outside the live asset directory.
    if (isset($request->chunk)) {
        $slot = $request->slot ?? null;
        $offset = $request->offset ?? null;
        $bytes = is_string($request->chunk) ? base64_decode($request->chunk, true) : false;
        if (!is_int($slot) || $slot < 0 || $slot >= $slots || !is_int($offset) || $offset < 0 ||
            $bytes === false || $bytes === '' || $offset > 16777216 - strlen($bytes)) {
            reply(400, ['error' => 'Invalid upload.']);
        }
        $path = $prefix . $slot;
        if ($offset && (!is_file($path) || filesize($path) !== $offset)) reply(409, ['error' => 'Upload interrupted.']);
        if (file_put_contents($path, $bytes, $offset ? FILE_APPEND : 0) !== strlen($bytes)) {
            throw new RuntimeException('Cannot stage font.');
        }
        reply(200, ['ok' => true]);
    }
    $choices = $request->choices ?? null;
    $features = $request->features ?? null;
    if (!is_array($choices) || count($choices) !== $slots || !array_is_list($choices) ||
        !is_array($features) || !array_is_list($features) || count($features) > 256 ||
        !is_string($request->name ?? null) || strlen($request->name) > 512 ||
        !is_string($request->key ?? null) || strlen($request->key) > 1024) {
        reply(400, ['error' => 'Invalid assignment.']);
    }
    foreach ($features as $tag) {
        if (!is_string($tag) || !preg_match('/^[a-zA-Z0-9 ]{4}$/D', $tag)) reply(400, ['error' => 'Invalid feature.']);
    }
    $roles = loadState(FONT_MANIFEST) ?? new stdClass();
    $pending = [];
    $weights = [];
    foreach ($choices as $i => $choice) {
        $id = $choice->id ?? null;
        $weight = $choice->weight ?? null;
        if (!is_string($id) || !preg_match('/^[a-f0-9]{64}$/D', $id) ||
            !is_numeric($weight) || is_string($weight) || $weight < 1 || $weight > 1000) {
            reply(400, ['error' => 'Invalid font choice.']);
        }
        $weights[] = (object) ['id' => $id, 'weight' => $weight];
        if (isset($pending[$id]) || is_file(FONT_DIR . "/$id")) continue;
        $source = $prefix . $i;
        if (!is_file($source) || hash_file('sha256', $source) !== $id ||
            !in_array(file_get_contents($source, false, null, 0, 4), ["\x00\x01\x00\x00", 'OTTO', 'wOFF', 'wOF2', 'true'], true)) {
            reply(409, ['error' => 'Missing or invalid font.']);
        }
        $pending[$id] = $source;
    }
    if (!is_dir(FONT_DIR) && !mkdir(FONT_DIR, 0700)) throw new RuntimeException('Cannot create font directory.');
    $roles->$role = (object) ['key' => $request->key, 'name' => $request->name,
        'choices' => $weights, 'features' => $features];
    try {
        foreach ($pending as $id => $source) {
            if (!rename($source, FONT_DIR . "/$id")) throw new RuntimeException('Cannot publish font.');
        }
        replaceFile(FONT_MANIFEST, json_encode($roles, JSON_THROW_ON_ERROR));
    } finally {
        $active = activeFonts(loadState(FONT_MANIFEST) ?? new stdClass());
        foreach (glob(FONT_DIR . '/*') as $path) {
            $id = basename($path);
            if (preg_match('/^[a-f0-9]{64}$/D', $id) && !isset($active[$id])) unlink($path);
        }
    }
    foreach (glob($prefix . '*') as $path) unlink($path);
    reply(200, ['ok' => true]);
}
