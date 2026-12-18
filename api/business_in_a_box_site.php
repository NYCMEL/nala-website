<?php
function biab_site_response($status, $payload) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function biab_site_slug($value) {
    $slug = strtolower(trim((string)$value));
    $slug = preg_replace('/[^a-z0-9-]+/', '-', $slug);
    $slug = trim(preg_replace('/-+/', '-', $slug), '-');
    if (strlen($slug) < 2 || strlen($slug) > 58) {
        biab_site_response(400, array('error' => 'Choose a valid website URL.'));
    }
    return $slug;
}

function biab_site_slug_from_url($value) {
    $url = trim((string)$value);
    $parts = parse_url($url);
    $host = strtolower((string)($parts['host'] ?? ''));
    $path = trim((string)($parts['path'] ?? ''), '/');
    if ($host !== 'nala-test.com' || !preg_match('#^locksmiths/([^/]+)$#i', $path, $match)) {
        biab_site_response(400, array('error' => 'The website URL must be under nala-test.com/locksmiths/.'));
    }
    return biab_site_slug($match[1]);
}

function biab_site_dir() {
    $dir = __DIR__ . '/../websites/public_sites';
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        biab_site_response(500, array('error' => 'Could not create the website storage folder.'));
    }
    return $dir;
}

function biab_site_file($slug) {
    return biab_site_dir() . '/' . $slug . '.json';
}

function biab_site_read_body() {
    $raw = (string)file_get_contents('php://input');
    if ($raw === '' && PHP_SAPI === 'cli') {
        $raw = (string)file_get_contents('php://stdin');
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : array();
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $slug = biab_site_slug($_GET['slug'] ?? '');
    $file = biab_site_file($slug);
    if (!is_file($file)) {
        biab_site_response(404, array('error' => 'Website not found.'));
    }
    $record = json_decode((string)file_get_contents($file), true);
    if (!is_array($record)) {
        biab_site_response(500, array('error' => 'Website data is unavailable.'));
    }
    $profile = is_array($record['profile'] ?? null) ? $record['profile'] : $record;
    biab_site_response(200, array('ok' => true, 'slug' => $slug, 'profile' => $profile));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    biab_site_response(405, array('error' => 'Method not allowed.'));
}

$data = biab_site_read_body();
if (!is_array($data) || !is_array($data['profile'] ?? null)) {
    biab_site_response(400, array('error' => 'Website profile data is required.'));
}

$slug = biab_site_slug_from_url($data['website'] ?? '');
$uid = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($data['profile']['nalaUID'] ?? ''));
if ($uid === '') {
    biab_site_response(400, array('error' => 'The business page ID is required.'));
}

$file = biab_site_file($slug);
if (is_file($file)) {
    $existing = json_decode((string)file_get_contents($file), true);
    $existingUid = is_array($existing) ? (string)($existing['nalaUID'] ?? ($existing['profile']['nalaUID'] ?? '')) : '';
    if ($existingUid !== '' && $existingUid !== $uid) {
        biab_site_response(409, array('error' => 'That website URL is already in use. Choose another URL.'));
    }
}

$record = array(
    'nalaUID' => $uid,
    'updatedAt' => gmdate('c'),
    'profile' => $data['profile']
);
$encoded = json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
if ($encoded === false || file_put_contents($file, $encoded, LOCK_EX) === false) {
    biab_site_response(500, array('error' => 'Could not publish the website.'));
}

biab_site_response(200, array(
    'ok' => true,
    'slug' => $slug,
    'url' => 'https://nala-test.com/locksmiths/' . $slug
));
?>
