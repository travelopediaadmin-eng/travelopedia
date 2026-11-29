<?php
/**
 * The TraveloPedia - Live Destinations API Bridge for HostGator
 * Supports GET, POST, PUT, DELETE with persistent JSON storage.
 */

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$DATA_DIR = __DIR__ . '/../data';
$DB_FILE = $DATA_DIR . '/destinations.json';

if (!is_dir($DATA_DIR)) {
    @mkdir($DATA_DIR, 0755, true);
}

function readDestinations($file) {
    if (file_exists($file)) {
        $content = @file_get_contents($file);
        if ($content) {
            $data = json_decode($content, true);
            if (is_array($data) && count($data) > 0) {
                return $data;
            }
        }
    }
    // Seed initial destinations
    $initial = [
        [
            'id' => 'dest-1',
            'name' => 'Dubai',
            'countryOrState' => 'UAE',
            'category' => 'international',
            'coverImage' => 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
            'tagline' => 'Futuristic Oasis & Desert Royalty',
            'packagesCount' => 4,
            'topAttractions' => ['Burj Khalifa', 'Desert Safari', 'Marina Dhow Cruise', 'Dubai Mall'],
            'featured' => true
        ],
        [
            'id' => 'dest-2',
            'name' => 'Bali',
            'countryOrState' => 'Indonesia',
            'category' => 'international',
            'coverImage' => 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
            'tagline' => 'Island of the Gods & Private Villas',
            'packagesCount' => 3,
            'topAttractions' => ['Ubud Waterfalls', 'Nusa Penida', 'Uluwatu Temple', 'Seminyak Beach'],
            'featured' => true
        ],
        [
            'id' => 'dest-3',
            'name' => 'Kashmir',
            'countryOrState' => 'India',
            'category' => 'domestic',
            'coverImage' => 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80',
            'tagline' => 'Paradise on Earth & Alpine Meadows',
            'packagesCount' => 3,
            'topAttractions' => ['Dal Lake Shikara', 'Gulmarg Gondola', 'Pahalgam Valley', 'Sonmarg'],
            'featured' => true
        ],
        [
            'id' => 'dest-4',
            'name' => 'Switzerland',
            'countryOrState' => 'Europe',
            'category' => 'international',
            'coverImage' => 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=800&q=80',
            'tagline' => 'Majestic Alps & Panoramic Glacier Trains',
            'packagesCount' => 2,
            'topAttractions' => ['Jungfraujoch', 'Mount Titlis', 'Interlaken', 'Lucerne Lake'],
            'featured' => true
        ]
    ];
    @file_put_contents($file, json_encode($initial, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
    return $initial;
}

function writeDestinations($file, $data) {
    return @file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

$method = $_SERVER['REQUEST_METHOD'];
$pathInfo = isset($_SERVER['PATH_INFO']) ? trim($_SERVER['PATH_INFO'], '/') : '';
$destId = isset($_GET['id']) ? trim($_GET['id']) : ($pathInfo ? $pathInfo : null);

// 1. GET: Fetch destinations
if ($method === 'GET') {
    $destinations = readDestinations($DB_FILE);

    if ($destId) {
        foreach ($destinations as $d) {
            if (($d['id'] ?? '') === $destId) {
                echo json_encode(['destination' => $d]);
                exit;
            }
        }
        http_response_code(404);
        echo json_encode(['error' => 'Destination not found']);
        exit;
    }

    echo json_encode(['destinations' => $destinations]);
    exit;
}

$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true) ?: [];

// 2. POST: Create destination
if ($method === 'POST') {
    $destinations = readDestinations($DB_FILE);
    $id = 'dest-' . (count($destinations) + 1);
    $newDest = array_merge([
        'id' => $id,
        'name' => 'New Destination',
        'countryOrState' => 'International',
        'category' => 'international',
        'coverImage' => 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
        'tagline' => 'Curated Luxury Experience',
        'packagesCount' => 1,
        'topAttractions' => ['Key Landmarks', 'Sightseeing'],
        'featured' => true
    ], $input);

    $destinations[] = $newDest;
    writeDestinations($DB_FILE, $destinations);

    echo json_encode(['success' => true, 'destination' => $newDest]);
    exit;
}

// 3. PUT / PATCH: Update destination
if ($method === 'PUT' || $method === 'PATCH') {
    $targetId = $destId ?: ($input['id'] ?? null);
    if (!$targetId) {
        http_response_code(400);
        echo json_encode(['error' => 'Destination ID is required']);
        exit;
    }

    $destinations = readDestinations($DB_FILE);
    $found = false;
    $updatedDest = null;

    foreach ($destinations as $idx => $d) {
        if (($d['id'] ?? '') === $targetId) {
            $destinations[$idx] = array_merge($d, $input);
            $updatedDest = $destinations[$idx];
            $found = true;
            break;
        }
    }

    if (!$found) {
        http_response_code(404);
        echo json_encode(['error' => 'Destination not found']);
        exit;
    }

    writeDestinations($DB_FILE, $destinations);
    echo json_encode(['success' => true, 'destination' => $updatedDest]);
    exit;
}

// 4. DELETE: Delete destination
if ($method === 'DELETE') {
    if (!$destId) {
        http_response_code(400);
        echo json_encode(['error' => 'Destination ID is required']);
        exit;
    }

    $destinations = readDestinations($DB_FILE);
    $filtered = array_values(array_filter($destinations, function($d) use ($destId) {
        return ($d['id'] ?? '') !== $destId;
    }));

    writeDestinations($DB_FILE, $filtered);
    echo json_encode(['success' => true, 'message' => 'Destination deleted successfully']);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
