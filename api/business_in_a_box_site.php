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

function biab_site_clean_uid($value) {
    return preg_replace('/[^a-zA-Z0-9_-]/', '', (string)$value);
}

function biab_site_assert_same_origin() {
    $expected = 'https://nala-test.com';
    $origin = rtrim((string)($_SERVER['HTTP_ORIGIN'] ?? ''), '/');
    if ($origin !== '') {
        if (!hash_equals($expected, strtolower($origin))) {
            biab_site_response(403, array('error' => 'Publishing request rejected.'));
        }
        return;
    }

    $referer = (string)($_SERVER['HTTP_REFERER'] ?? '');
    $parts = $referer !== '' ? parse_url($referer) : false;
    $refererOrigin = is_array($parts)
        ? strtolower((string)($parts['scheme'] ?? '')) . '://' . strtolower((string)($parts['host'] ?? ''))
        : '';
    if ($refererOrigin === '' || !hash_equals($expected, $refererOrigin)) {
        biab_site_response(403, array('error' => 'Publishing request rejected.'));
    }
}

function biab_site_session_payload() {
    $cookie = (string)($_SERVER['HTTP_COOKIE'] ?? '');
    if ($cookie === '') {
        biab_site_response(401, array('error' => 'Sign in before publishing.'));
    }

    $url = 'https://nala-test.com/api/me.php';
    $raw = false;
    if (function_exists('curl_init')) {
        $handle = curl_init($url);
        curl_setopt_array($handle, array(
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_CONNECTTIMEOUT => 3,
            CURLOPT_TIMEOUT => 5,
            CURLOPT_HTTPHEADER => array('Accept: application/json', 'Cookie: ' . $cookie)
        ));
        $raw = curl_exec($handle);
        $status = (int)curl_getinfo($handle, CURLINFO_HTTP_CODE);
        curl_close($handle);
        if ($raw === false || $status !== 200) {
            biab_site_response(503, array('error' => 'Could not verify the signed-in account.'));
        }
    } else {
        $context = stream_context_create(array('http' => array(
            'method' => 'GET',
            'timeout' => 5,
            'ignore_errors' => true,
            'header' => "Accept: application/json\r\nCookie: " . $cookie . "\r\n"
        )));
        $raw = @file_get_contents($url, false, $context);
        if ($raw === false) {
            biab_site_response(503, array('error' => 'Could not verify the signed-in account.'));
        }
    }

    $session = json_decode((string)$raw, true);
    if (!is_array($session) || empty($session['logged_in']) || !is_array($session['user'] ?? null)) {
        biab_site_response(401, array('error' => 'Sign in before publishing.'));
    }
    return $session;
}

function biab_site_session_owner_uid($session) {
    $user = $session['user'];
    if ((int)($user['has_business_in_a_box'] ?? 0) !== 1) {
        biab_site_response(403, array('error' => 'Business in a Box access is required to publish.'));
    }

    foreach (array('nalaUID', 'nala_uid', 'user_id', 'id') as $key) {
        $uid = biab_site_clean_uid($user[$key] ?? '');
        if ($uid !== '') {
            return $uid;
        }
    }
    biab_site_response(403, array('error' => 'Could not verify ownership of this business profile.'));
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

biab_site_assert_same_origin();
$session = biab_site_session_payload();
$uid = biab_site_session_owner_uid($session);

$data = biab_site_read_body();
if (!is_array($data) || !is_array($data['profile'] ?? null)) {
    biab_site_response(400, array('error' => 'Website profile data is required.'));
}

$submittedUid = biab_site_clean_uid($data['profile']['nalaUID'] ?? '');
if ($submittedUid !== '' && !hash_equals($uid, $submittedUid)) {
    biab_site_response(403, array('error' => 'You can publish only your own business website.'));
}

$slug = biab_site_slug_from_url($data['website'] ?? '');
$file = biab_site_file($slug);
if (is_file($file)) {
    $existing = json_decode((string)file_get_contents($file), true);
    $existingUid = is_array($existing)
        ? biab_site_clean_uid($existing['nalaUID'] ?? ($existing['profile']['nalaUID'] ?? ''))
        : '';
    if ($existingUid === '' || !hash_equals($uid, $existingUid)) {
        biab_site_response(403, array('error' => 'You do not own this published website.'));
    }
}

$profile = $data['profile'];
$profile['nalaUID'] = $uid;
$record = array(
    'nalaUID' => $uid,
    'updatedAt' => gmdate('c'),
    'profile' => $profile
);
$encoded = json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
if ($encoded === false || file_put_contents($file, $encoded, LOCK_EX) === false) {
    biab_site_response(500, array('error' => 'Could not publish the website.'));
}

error_log('BIAB site published: slug=' . $slug . ' owner=' . $uid);
biab_site_response(200, array(
    'ok' => true,
    'slug' => $slug,
    'url' => 'https://nala-test.com/locksmiths/' . $slug
));
?>

