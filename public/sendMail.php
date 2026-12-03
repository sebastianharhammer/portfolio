<?php
// Contact form endpoint. Accepts a JSON POST from the portfolio site only.
// Needs PHP 7.4 or later (arrow functions, nullable return types).

const ALLOWED_ORIGINS = [
    'https://sebastian-harhammer.com',
    'https://www.sebastian-harhammer.com',
];
const RECIPIENT = 'sebastian.harhammer@gmail.com';
const RATE_LIMIT_MAX = 5;          // mails per IP ...
const RATE_LIMIT_WINDOW = 3600;    // ... per hour
// Where the per-IP counters live. Must be writable by PHP; if it is not, the
// endpoint refuses to send (fail closed) and logs why.
const RATE_LIMIT_DIR = null;       // null = sys_get_temp_dir()

// Reverse proxy / CDN. Default: off, the client IP is REMOTE_ADDR.
// Behind Cloudflare, set TRUSTED_PROXY_HEADER to 'HTTP_CF_CONNECTING_IP' and list
// Cloudflare's ranges (https://www.cloudflare.com/ips/) in TRUSTED_PROXIES.
// The header is only believed when REMOTE_ADDR is inside one of those ranges.
const TRUSTED_PROXY_HEADER = '';
const TRUSTED_PROXIES = [];        // CIDR strings, e.g. '173.245.48.0/20'
const NAME_MIN = 3;
const NAME_MAX = 100;
const MESSAGE_MIN = 4;
const MESSAGE_MAX = 5000;

// A PHP warning printed before the JSON would corrupt the response.
ini_set('display_errors', '0');

header('Content-Type: application/json');
header('Vary: Origin');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, ALLOWED_ORIGINS, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
}

function respond(int $code, string $status, string $message): void
{
    http_response_code($code);
    echo json_encode(['status' => $status, 'message' => $message]);
    exit;
}

function ip_in_cidr(string $ip, string $cidr): bool
{
    [$subnet, $bits] = array_pad(explode('/', $cidr, 2), 2, null);
    $ipBin = @inet_pton($ip);
    $subnetBin = @inet_pton((string) $subnet);
    if ($ipBin === false || $subnetBin === false || strlen($ipBin) !== strlen($subnetBin)) {
        return false;
    }
    $maxBits = strlen($subnetBin) * 8; // 32 for IPv4, 128 for IPv6
    if ($bits === null) {
        $bits = $maxBits;
    } elseif (!preg_match('/^\d{1,3}$/', $bits) || (int) $bits > $maxBits) {
        // A typo like '1.2.3.4/x' must not become /0 and match every address.
        error_log("sendMail.php: invalid CIDR in TRUSTED_PROXIES ignored: $cidr");
        return false;
    } else {
        $bits = (int) $bits;
    }
    $bytes = intdiv($bits, 8);
    if (substr($ipBin, 0, $bytes) !== substr($subnetBin, 0, $bytes)) {
        return false;
    }
    $rest = $bits % 8;
    if ($rest === 0) {
        return true;
    }
    $mask = chr((0xFF << (8 - $rest)) & 0xFF);
    return (($ipBin[$bytes] & $mask) === ($subnetBin[$bytes] & $mask));
}

/** The visitor's IP: REMOTE_ADDR, or the trusted proxy's header when the request really comes from that proxy. */
function client_ip(): string
{
    $remote = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    if (TRUSTED_PROXY_HEADER === '' || empty($_SERVER[TRUSTED_PROXY_HEADER])) {
        return $remote;
    }
    foreach (TRUSTED_PROXIES as $cidr) {
        if (ip_in_cidr($remote, $cidr)) {
            $forwarded = trim((string) $_SERVER[TRUSTED_PROXY_HEADER]);
            return filter_var($forwarded, FILTER_VALIDATE_IP) ? $forwarded : $remote;
        }
    }
    return $remote;
}

/**
 * Counts this request for $ip. Returns true while under the limit, false when over it,
 * null when the counter cannot be stored (caller must refuse: fail closed).
 * Read and write happen under one exclusive lock, so parallel requests cannot overshoot.
 */
function within_rate_limit(string $ip): ?bool
{
    $dir = RATE_LIMIT_DIR ?? sys_get_temp_dir();
    $file = rtrim($dir, '/') . '/sendmail_' . hash('sha256', $ip);
    $fh = @fopen($file, 'c+');
    if ($fh === false) {
        error_log("sendMail.php: rate-limit file not writable: $file");
        return null;
    }
    try {
        if (!flock($fh, LOCK_EX)) {
            error_log("sendMail.php: cannot lock rate-limit file: $file");
            return null;
        }
        $now = time();
        $hits = json_decode((string) stream_get_contents($fh), true) ?: [];
        $hits = array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - RATE_LIMIT_WINDOW));
        if (count($hits) >= RATE_LIMIT_MAX) {
            return false;
        }
        $hits[] = $now;
        $json = json_encode($hits);
        if (!ftruncate($fh, 0) || !rewind($fh) || fwrite($fh, $json) !== strlen($json)) {
            error_log("sendMail.php: cannot write rate-limit file: $file");
            return null;
        }
        fflush($fh);
        return true;
    } finally {
        flock($fh, LOCK_UN);
        fclose($fh);
    }
}

function str_len(string $s): int
{
    return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s);
}

switch ($_SERVER['REQUEST_METHOD']) {
    case 'OPTIONS':
        http_response_code(204);
        exit;

    case 'POST':
        // Browsers always send Origin on a cross-origin or same-origin POST with JSON;
        // reject other sites. Requests without Origin (curl) are still rate limited.
        if ($origin !== '' && !in_array($origin, ALLOWED_ORIGINS, true)) {
            respond(403, 'error', 'Origin not allowed');
        }

        $params = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($params)) {
            respond(400, 'error', 'Invalid request');
        }

        // Honeypot: the hidden "hp_x7k" field is empty for humans. Pretend success for bots.
        if (!empty($params['hp_x7k'])) {
            respond(200, 'success', 'Email sent successfully');
        }

        $email = trim((string) ($params['email'] ?? ''));
        $name = trim(str_replace(["\r", "\n"], ' ', (string) ($params['name'] ?? '')));
        $message = trim((string) ($params['message'] ?? ''));
        $checkbox = ($params['checkbox'] ?? false) === true;

        if (
            !filter_var($email, FILTER_VALIDATE_EMAIL)
            || str_len($name) < NAME_MIN || str_len($name) > NAME_MAX
            || str_len($message) < MESSAGE_MIN || str_len($message) > MESSAGE_MAX
            || !$checkbox
        ) {
            respond(400, 'error', 'Invalid input');
        }

        $allowed = within_rate_limit(client_ip());
        if ($allowed === null) {
            respond(503, 'error', 'Service temporarily unavailable');
        }
        if ($allowed === false) {
            respond(429, 'error', 'Too many requests');
        }

        $subject = "Contact From <$email>";
        $emailBody = 'From: ' . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . '<br>'
            . nl2br(htmlspecialchars($message, ENT_QUOTES, 'UTF-8'));
        $headers = [
            'MIME-Version: 1.0',
            'Content-type: text/html; charset=utf-8',
            'From: noreply@sebastian-harhammer.com',
            'Reply-To: ' . $email,
        ];

        if (mail(RECIPIENT, $subject, $emailBody, implode("\r\n", $headers))) {
            respond(200, 'success', 'Email sent successfully');
        }
        respond(500, 'error', 'Failed to send email');

    default:
        header('Allow: POST, OPTIONS');
        respond(405, 'error', 'Method not allowed');
}
