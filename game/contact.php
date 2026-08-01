<?php
// contact.php
// Basic form handler — sanitize input, store message, and attempt mail.
// NOTE: For production you should add CSRF protection and proper rate-limiting.

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo "Method not allowed";
    exit;
}

function clean($s){
    return htmlspecialchars(trim($s), ENT_QUOTES, 'UTF-8');
}

$name = isset($_POST['name']) ? clean($_POST['name']) : '';
$email = isset($_POST['email']) ? filter_var($_POST['email'], FILTER_SANITIZE_EMAIL) : '';
$message = isset($_POST['message']) ? clean($_POST['message']) : '';

$errors = [];
if (strlen($name) < 2) $errors[] = 'Name is too short';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Invalid email';
if (strlen($message) < 10) $errors[] = 'Message too short';

if (!empty($errors)) {
    // redirect back with simple error message (client can read)
    header("Location: {$_SERVER['HTTP_REFERER']}?status=error&msg=".urlencode(implode('; ',$errors)));
    exit;
}

// prepare log entry
$entry = sprintf("[%s] %s <%s>\n%s\n\n", date('Y-m-d H:i:s'), $name, $email, $message);
$logfile = __DIR__ . '/messages.log';
file_put_contents($logfile, $entry, FILE_APPEND | LOCK_EX);

// try sending email (server must be configured)
$to = 'contact@yourdomain.com'; // CHANGE THIS to your contact email
$subject = "New contact from Zentry website";
$body = "Name: $name\nEmail: $email\n\nMessage:\n$message\n";
$headers = "From: noreply@yourdomain.com\r\nReply-To: $email\r\n";

@mail($to, $subject, $body, $headers); // @ to suppress warnings; in prod handle errors

// redirect back with success
header("Location: {$_SERVER['HTTP_REFERER']}?status=ok");
exit;
?>
