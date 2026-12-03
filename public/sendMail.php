<?php
// Contact form endpoint. Accepts a JSON POST from the portfolio site only.

const ALLOWED_ORIGINS = [
    'https://sebastian-harhammer.com',
    'https://www.sebastian-harhammer.com',
];
const RECIPIENT = 'sebastian.harhammer@gmail.com';
const RATE_LIMIT_MAX = 5;          // mails per IP ...
const RATE_LIMIT_WINDOW = 3600;    // ... per hour
const NAME_MIN = 3;
const NAME_MAX = 100;
const MESSAGE_MIN = 4;
const MESSAGE_MAX = 5000;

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

/** Returns true while the client is under the limit, and counts this request. */
function within_rate_limit(string $ip): bool
{
    $file = sys_get_temp_dir() . '/sendmail_' . hash('sha256', $ip);
    $now = time();
    $hits = [];
    if (is_file($file)) {
        $hits = json_decode((string) file_get_contents($file), true) ?: [];
    }
    $hits = array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - RATE_LIMIT_WINDOW));
    if (count($hits) >= RATE_LIMIT_MAX) {
        return false;
    }
    $hits[] = $now;
    file_put_contents($file, json_encode($hits), LOCK_EX);
    return true;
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

        // Honeypot: the hidden "website" field is empty for humans. Pretend success for bots.
        if (!empty($params['website'])) {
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

        if (!within_rate_limit($_SERVER['REMOTE_ADDR'] ?? 'unknown')) {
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
