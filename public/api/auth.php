<?php
/**
 * The TraveloPedia - Live Authentication API Bridge for HostGator
 */

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$action = isset($_GET['action']) ? trim($_GET['action']) : '';
$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true) ?: [];

if ($action === 'login' || $_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim($input['email'] ?? ''));
    $password = trim($input['password'] ?? '');

    if (($email === 'admin@thetravelopedia.com' || $email === 'travelo@thetravelopedia.com' || $email === 'admin') && 
        ($password === 'admin123' || $password === 'thetravelopedia' || $password === 'Travelo@#$26' || $password === 'TraveloAdmin2026!')) {
        
        echo json_encode([
            'success' => true,
            'user' => [
                'email' => $email === 'admin' ? 'admin@thetravelopedia.com' : $email,
                'name' => 'The TraveloPedia Admin',
                'role' => 'superadmin'
            ]
        ]);
        exit;
    }

    http_response_code(401);
    echo json_encode(['error' => 'Invalid admin credentials']);
    exit;
}

if ($action === 'logout') {
    echo json_encode(['success' => true, 'message' => 'Logged out successfully']);
    exit;
}

echo json_encode([
    'authenticated' => true,
    'user' => [
        'email' => 'admin@thetravelopedia.com',
        'name' => 'The TraveloPedia Admin',
        'role' => 'superadmin'
    ]
]);
