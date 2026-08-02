<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Upload-Secret");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Secret key to verify requests from Vercel Next.js backend
$SECRET_KEY = "idealdryfruit_media_secret_2026_change_me";

// Verify secret header across different PHP/Nginx/Apache configurations
$authHeader = '';
if (isset($_SERVER['HTTP_X_UPLOAD_SECRET'])) {
    $authHeader = $_SERVER['HTTP_X_UPLOAD_SECRET'];
} else if (function_exists('apache_request_headers')) {
    $headers = apache_request_headers();
    if (isset($headers['X-Upload-Secret'])) {
        $authHeader = $headers['X-Upload-Secret'];
    } else if (isset($headers['x-upload-secret'])) {
        $authHeader = $headers['x-upload-secret'];
    }
}

if (!empty($SECRET_KEY) && $authHeader !== $SECRET_KEY) {
    http_response_code(401);
    header("Content-Type: application/json");
    echo json_encode(["error" => "Unauthorized request to media server"]);
    exit();
}

// Handle GET list of media files
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $uploadDir = __DIR__ . '/uploads/';
    $files = [];
    if (is_dir($uploadDir)) {
        $scanned = array_diff(scandir($uploadDir), array('.', '..'));
        foreach ($scanned as $file) {
            $filePath = $uploadDir . $file;
            if (is_file($filePath)) {
                $files[] = [
                    "filename" => $file,
                    "url" => "https://media.idealdryfruit.com/uploads/" . $file,
                    "size" => filesize($filePath),
                    "createdAt" => filemtime($filePath) * 1000
                ];
            }
        }
    }
    header("Content-Type: application/json");
    echo json_encode(["success" => true, "media" => array_values($files)]);
    exit();
}

// Handle POST file upload
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_FILES['file'])) {
        http_response_code(400);
        echo json_encode(["error" => "No file uploaded"]);
        exit();
    }

    $file = $_FILES['file'];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        http_response_code(500);
        echo json_encode(["error" => "Upload error code: " . $file['error']]);
        exit();
    }

    $uploadDir = __DIR__ . '/uploads/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $customFilename = isset($_POST['filename']) ? preg_replace('/[^a-zA-Z0-9\._-]/', '', $_POST['filename']) : basename($file['name']);
    $targetPath = $uploadDir . $customFilename;

    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        $publicUrl = "https://media.idealdryfruit.com/uploads/" . $customFilename;
        header("Content-Type: application/json");
        echo json_encode([
            "success" => true,
            "url" => $publicUrl,
            "filename" => $customFilename,
            "size" => filesize($targetPath)
        ]);
        exit();
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Failed to save file on Hostinger server"]);
        exit();
    }
}
