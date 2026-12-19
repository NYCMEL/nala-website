<?php
function biab_logo_json_response($status, $payload) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function biab_logo_read_json_body() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '{}', true);
    return is_array($data) ? $data : array();
}

function biab_logo_uid($value) {
    $uid = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)$value);
    if ($uid === '') {
        biab_logo_json_response(400, array('error' => 'Missing business page ID.'));
    }
    return $uid;
}

function biab_logo_dir() {
    $appRoot = !empty($_SERVER['DOCUMENT_ROOT']) ? rtrim((string)$_SERVER['DOCUMENT_ROOT'], '/\\') : dirname(__DIR__);
    if (basename($appRoot) === 'repo_deploy') {
        $appRoot = dirname($appRoot);
    }
    $dir = $appRoot . '/websites/logos';
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
    return $dir;
}

function biab_logo_db() {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    if (!class_exists('PDO')) {
        biab_logo_json_response(500, array('error' => 'Database support is not available on this server.'));
    }
    try {
        $pdo = new PDO('sqlite:' . biab_logo_dir() . '/business_in_a_box_logos.sqlite');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->exec('CREATE TABLE IF NOT EXISTS logos (
            nala_uid TEXT PRIMARY KEY,
            provider_logo_id TEXT,
            payload TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )');
        $pdo->exec('CREATE TABLE IF NOT EXISTS logo_options (
            nala_uid TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            provider TEXT NOT NULL,
            created_at TEXT NOT NULL
        )');
        $pdo->exec('CREATE TABLE IF NOT EXISTS logo_option_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nala_uid TEXT NOT NULL,
            signature TEXT NOT NULL,
            provider TEXT NOT NULL,
            concept TEXT,
            created_at TEXT NOT NULL
        )');
        $pdo->exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_logo_option_history_uid_signature
            ON logo_option_history (nala_uid, signature)');
    } catch (Exception $e) {
        biab_logo_json_response(500, array('error' => 'Could not open logo database.'));
    }
    return $pdo;
}

function biab_logo_get($uid) {
    $stmt = biab_logo_db()->prepare('SELECT * FROM logos WHERE nala_uid = :uid LIMIT 1');
    $stmt->execute(array(':uid' => $uid));
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) {
        return null;
    }
    $payload = json_decode($row['payload'] ?? '{}', true);
    if (!is_array($payload)) {
        return null;
    }
    $payload = biab_logo_normalize_logo($payload);
    if (!$payload) {
        biab_logo_delete_logo($uid);
        return null;
    }
    $payload['providerLogoId'] = $payload['providerLogoId'] ?? ($row['provider_logo_id'] ?? '');
    $payload['updatedAt'] = $payload['updatedAt'] ?? ($row['updated_at'] ?? '');
    return $payload;
}

function biab_logo_delete_logo($uid) {
    $stmt = biab_logo_db()->prepare('DELETE FROM logos WHERE nala_uid = :uid');
    $stmt->execute(array(':uid' => $uid));
    return true;
}

function biab_logo_delete_options($uid) {
    $stmt = biab_logo_db()->prepare('DELETE FROM logo_options WHERE nala_uid = :uid');
    $stmt->execute(array(':uid' => $uid));
    return true;
}

function biab_logo_reset($uid) {
    biab_logo_delete_logo($uid);
    biab_logo_delete_options($uid);
    return true;
}

function biab_logo_get_options($uid) {
    $stmt = biab_logo_db()->prepare('SELECT * FROM logo_options WHERE nala_uid = :uid LIMIT 1');
    $stmt->execute(array(':uid' => $uid));
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) {
        return null;
    }
    $options = json_decode($row['payload'] ?? '[]', true);
    if (!is_array($options)) {
        return null;
    }
    $cleanOptions = array();
    $expectedCount = biab_logo_expected_option_count(json_decode($row['provider'] ?? '{}', true) ?: array());
    foreach (array_slice($options, 0, $expectedCount) as $option) {
        $normalized = biab_logo_normalize_logo(is_array($option) ? $option : array());
        if ($normalized) {
            $cleanOptions[] = $normalized;
        }
    }
    if (count($cleanOptions) !== $expectedCount) {
        biab_logo_remember_option_signatures($uid, $cleanOptions);
        biab_logo_delete_options($uid);
        return null;
    }
    return array(
        'options' => $cleanOptions,
        'provider' => json_decode($row['provider'] ?? '{}', true) ?: array(),
        'createdAt' => $row['created_at'] ?? ''
    );
}

function biab_logo_save_options($uid, $options, $provider) {
    $cleanOptions = array();
    $expectedCount = biab_logo_expected_option_count(is_array($provider) ? $provider : array());
    foreach (array_slice(is_array($options) ? $options : array(), 0, $expectedCount) as $option) {
        $normalized = biab_logo_normalize_logo(is_array($option) ? $option : array());
        if ($normalized) {
            $cleanOptions[] = $normalized;
        }
    }
    if (count($cleanOptions) !== $expectedCount) {
        biab_logo_json_response(502, array('error' => 'Exactly ' . $expectedCount . ' logo options are required.'));
    }
    $now = gmdate('c');
    $stmt = biab_logo_db()->prepare('INSERT OR REPLACE INTO logo_options
        (nala_uid, payload, provider, created_at)
        VALUES
        (:uid, :payload, :provider, :created_at)');
    $stmt->execute(array(
        ':uid' => $uid,
        ':payload' => json_encode($cleanOptions, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
        ':provider' => json_encode(is_array($provider) ? $provider : array(), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
        ':created_at' => $now
    ));
    biab_logo_remember_option_signatures($uid, $cleanOptions);
    return array(
        'options' => $cleanOptions,
        'provider' => is_array($provider) ? $provider : array(),
        'createdAt' => $now
    );
}

function biab_logo_get_history_signatures($uid, $limit = 120) {
    $stmt = biab_logo_db()->prepare('SELECT signature FROM logo_option_history
        WHERE nala_uid = :uid
        ORDER BY id DESC
        LIMIT :limit');
    $stmt->bindValue(':uid', $uid, PDO::PARAM_STR);
    $stmt->bindValue(':limit', max(1, (int)$limit), PDO::PARAM_INT);
    $stmt->execute();
    $signatures = array();
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $signature = trim((string)($row['signature'] ?? ''));
        if ($signature !== '') {
            $signatures[] = $signature;
        }
    }
    return $signatures;
}

function biab_logo_remember_option_signatures($uid, $options) {
    if (!function_exists('biab_logo_option_signature')) {
        return;
    }
    $now = gmdate('c');
    $stmt = biab_logo_db()->prepare('INSERT OR IGNORE INTO logo_option_history
        (nala_uid, signature, provider, concept, created_at)
        VALUES
        (:uid, :signature, :provider, :concept, :created_at)');
    foreach (is_array($options) ? $options : array() as $option) {
        if (!is_array($option)) {
            continue;
        }
        $signature = biab_logo_option_signature($option);
        if ($signature === '') {
            continue;
        }
        $stmt->execute(array(
            ':uid' => $uid,
            ':signature' => $signature,
            ':provider' => preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($option['provider'] ?? '')),
            ':concept' => biab_logo_slice((string)($option['concept'] ?? ''), 80),
            ':created_at' => $now
        ));
    }
}

function biab_logo_expected_option_count($provider) {
    if (is_array($provider) && !empty($provider['testComparison'])) {
        return 12;
    }
    $count = is_array($provider) ? (int)($provider['expectedCount'] ?? 0) : 0;
    if ($count === 12) {
        return 12;
    }
    return 6;
}

function biab_logo_save($uid, $logo) {
    if (!is_array($logo)) {
        biab_logo_json_response(400, array('error' => 'Logo data is required.'));
    }

    $saved = biab_logo_normalize_logo($logo);
    if (!$saved) {
        biab_logo_json_response(400, array('error' => 'Choose a valid logo first.'));
    }

    $now = gmdate('c');
    $saved['updatedAt'] = $now;
    $providerLogoId = preg_replace('/[^a-zA-Z0-9_.:-]/', '', (string)($saved['providerLogoId'] ?? $saved['id'] ?? ''));

    $stmt = biab_logo_db()->prepare('INSERT OR REPLACE INTO logos
        (nala_uid, provider_logo_id, payload, updated_at)
        VALUES
        (:uid, :provider_logo_id, :payload, :updated_at)');
    $stmt->execute(array(
        ':uid' => $uid,
        ':provider_logo_id' => $providerLogoId,
        ':payload' => json_encode($saved, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
        ':updated_at' => $now
    ));

    return $saved;
}

function biab_logo_normalize_logo($logo) {
    $id = preg_replace('/[^a-zA-Z0-9_.:-]/', '', (string)($logo['id'] ?? $logo['providerLogoId'] ?? ''));
    $name = trim((string)($logo['name'] ?? $logo['label'] ?? 'Logo'));
    $svg = biab_logo_sanitize_svg($logo['svg'] ?? '');
    $previewUrl = biab_logo_clean_url($logo['previewUrl'] ?? '');
    $image = biab_logo_clean_url($logo['image'] ?? '');

    if (biab_logo_is_preview_test_logo($id, $name, $svg, $previewUrl, $image)) {
        return null;
    }

    if ($id === '' || ($svg === '' && $previewUrl === '' && $image === '')) {
        return null;
    }

    $colors = biab_logo_normalize_colors($logo['colors'] ?? array());
    $brand = is_array($logo['brand'] ?? null) ? $logo['brand'] : array();

    $normalized = array(
        'id' => $id,
        'providerLogoId' => (string)($logo['providerLogoId'] ?? $id),
        'name' => $name !== '' ? biab_logo_slice($name, 120) : 'Logo',
        'svg' => $svg,
        'previewUrl' => $previewUrl,
        'image' => $image,
        'colors' => $colors,
        'brand' => $brand,
        'provider' => preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($logo['provider'] ?? 'zoviz')),
        'previewOnly' => !empty($logo['previewOnly']),
        'selectedAt' => (string)($logo['selectedAt'] ?? gmdate('c'))
    );
    if (!empty($logo['concept'])) {
        $normalized['concept'] = biab_logo_slice(preg_replace('/[^a-zA-Z0-9 &_-]/', '', (string)$logo['concept']), 80);
    }
    if (!empty($logo['generationVersion'])) {
        $normalized['generationVersion'] = (int)$logo['generationVersion'];
    }
    return $normalized;
}

function biab_logo_normalize_colors($colors) {
    if (!is_array($colors)) {
        return array();
    }
    $out = array();
    foreach ($colors as $color) {
        if (is_array($color)) {
            $color = $color['color'] ?? $color['hex'] ?? $color['value'] ?? '';
        }
        $color = trim((string)$color);
        if (preg_match('/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/', $color)) {
            $out[] = strtolower($color);
        }
    }
    return array_values(array_unique($out));
}

function biab_logo_is_preview_test_logo($id, $name, $svg, $previewUrl, $image) {
    $haystack = strtolower($id . ' ' . $name . ' ' . $svg . ' ' . $previewUrl . ' ' . $image);
    if (strpos($haystack, 'zoviz preview test') !== false) {
        return true;
    }
    if (strpos($haystack, 'preview-logo-') !== false) {
        return true;
    }
    return false;
}

function biab_logo_sanitize_svg($svg) {
    $svg = trim((string)$svg);
    if ($svg === '' || stripos($svg, '<svg') !== 0) {
        return '';
    }
    $svg = preg_replace('/<script\b[^>]*>.*?<\/script>/is', '', $svg);
    $svg = preg_replace('/\son[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $svg);
    $svg = preg_replace('/javascript\s*:/i', '', $svg);
    return biab_logo_slice($svg, 120000);
}

function biab_logo_clean_url($url) {
    $url = trim((string)$url);
    if ($url === '') {
        return '';
    }
    if (!preg_match('/^https?:\/\//i', $url)) {
        return '';
    }
    return biab_logo_slice($url, 1000);
}

function biab_logo_escape($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

function biab_logo_slice($value, $length) {
    $value = (string)$value;
    if (function_exists('mb_substr')) {
        return mb_substr($value, 0, $length);
    }
    return substr($value, 0, $length);
}

?>
