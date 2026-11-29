<?php
/**
 * The TraveloPedia - Live Packages API Bridge for HostGator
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
$DB_FILE = $DATA_DIR . '/packages.json';

if (!is_dir($DATA_DIR)) {
    @mkdir($DATA_DIR, 0755, true);
}

function readPackages($file) {
    if (file_exists($file)) {
        $content = @file_get_contents($file);
        if ($content) {
            $data = json_decode($content, true);
            if (is_array($data) && count($data) > 0) {
                return $data;
            }
        }
    }
    // Seed initial 12 luxury packages
    $initial = [
        [
            'id' => 'pkg-1',
            'slug' => 'dubai-extravaganza-luxury',
            'title' => 'Dubai Extravaganza: Skyline & Desert Dunes Luxury',
            'subtitle' => 'Burj Khalifa At The Top, Premium 4x4 Desert Safari & Marina Dhow Cruise',
            'category' => 'international',
            'subcategory' => 'Middle East',
            'destination' => 'Dubai, UAE',
            'durationNights' => 5,
            'durationDays' => 6,
            'tripType' => 'Customized',
            'basePrice' => 58000,
            'discountedPrice' => 47999,
            'hotelRating' => 5,
            'flightsIncluded' => false,
            'mealsIncluded' => true,
            'transfersIncluded' => true,
            'bestTimeToVisit' => 'October to April',
            'badge' => 'Bestseller',
            'featured' => true,
            'active' => true,
            'heroImage' => 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
            'gallery' => ['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80'],
            'overview' => 'Experience the glitz, glamour, and futuristic allure of Dubai with The TraveloPedia.'
        ],
        [
            'id' => 'pkg-2',
            'slug' => 'bali-bliss-tropical-paradise',
            'title' => 'Bali Bliss: Private Villa & Cultural Ubud Retreat',
            'subtitle' => 'Floating Breakfast in Ubud, Nusa Penida Island Speedboat & Uluwatu Sunset',
            'category' => 'international',
            'subcategory' => 'Southeast Asia',
            'destination' => 'Bali, Indonesia',
            'durationNights' => 6,
            'durationDays' => 7,
            'tripType' => 'Honeymoon',
            'basePrice' => 64000,
            'discountedPrice' => 54999,
            'hotelRating' => 5,
            'flightsIncluded' => false,
            'mealsIncluded' => true,
            'transfersIncluded' => true,
            'bestTimeToVisit' => 'April to October',
            'badge' => 'Honeymoon Special',
            'featured' => true,
            'active' => true,
            'heroImage' => 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
            'gallery' => ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80'],
            'overview' => 'Immerse in the tropical sanctuary of Bali with private pool villas in Ubud and beachfront luxury in Seminyak.'
        ],
        [
            'id' => 'pkg-3',
            'slug' => 'kashmir-paradise-on-earth-luxury',
            'title' => 'Kashmir Paradise: Dal Lake Houseboat & Gulmarg Gondola',
            'subtitle' => 'Luxury Houseboat in Srinagar, Meadow of Gold Sonmarg & Gulmarg Snow Safari',
            'category' => 'domestic',
            'subcategory' => 'North India',
            'destination' => 'Kashmir, India',
            'durationNights' => 5,
            'durationDays' => 6,
            'tripType' => 'Family',
            'basePrice' => 45000,
            'discountedPrice' => 36999,
            'hotelRating' => 5,
            'flightsIncluded' => false,
            'mealsIncluded' => true,
            'transfersIncluded' => true,
            'bestTimeToVisit' => 'March to October & December for Snow',
            'badge' => 'Family Favorite',
            'featured' => true,
            'active' => true,
            'heroImage' => 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
            'gallery' => ['https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80'],
            'overview' => 'Discover the heaven on earth with Shikara rides on Dal Lake, heritage Mughal gardens, and snow-capped peaks.'
        ],
        [
            'id' => 'pkg-4',
            'slug' => 'swiss-alps-parisian-romance-luxury',
            'title' => 'Swiss Alps & Parisian Romance: Grand European Circuit',
            'subtitle' => 'Jungfraujoch Top of Europe, Mount Titlis Cable Car & Seine River Cruise',
            'category' => 'international',
            'subcategory' => 'Europe',
            'destination' => 'Swiss Alps & Paris',
            'durationNights' => 8,
            'durationDays' => 9,
            'tripType' => 'Customized',
            'basePrice' => 210000,
            'discountedPrice' => 189999,
            'hotelRating' => 5,
            'flightsIncluded' => false,
            'mealsIncluded' => true,
            'transfersIncluded' => true,
            'bestTimeToVisit' => 'May to October',
            'badge' => 'Luxury Signature',
            'featured' => true,
            'active' => true,
            'heroImage' => 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
            'gallery' => ['https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80'],
            'overview' => 'The ultimate luxury getaway combining the romantic charm of Paris with the breathtaking Alpine heights of Switzerland.'
        ],
        [
            'id' => 'pkg-5',
            'slug' => 'vietnam-heritage-danang-luxury',
            'title' => 'Vietnam Heritage: Halong Bay Cruise & Golden Bridge',
            'subtitle' => 'Overnight 5★ Cruise on Halong Bay, Lantern City Hoi An & Ba Na Hills',
            'category' => 'international',
            'subcategory' => 'Southeast Asia',
            'destination' => 'Vietnam',
            'durationNights' => 6,
            'durationDays' => 7,
            'tripType' => 'Customized',
            'basePrice' => 55000,
            'discountedPrice' => 45999,
            'hotelRating' => 5,
            'flightsIncluded' => false,
            'mealsIncluded' => true,
            'transfersIncluded' => true,
            'bestTimeToVisit' => 'October to April',
            'badge' => 'Trending 2026',
            'featured' => true,
            'active' => true,
            'heroImage' => 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80',
            'gallery' => ['https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80'],
            'overview' => 'Explore the majestic emerald waters of Halong Bay and the architectural marvel of Golden Bridge in Danang.'
        ]
    ];
    @file_put_contents($file, json_encode($initial, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
    return $initial;
}

function writePackages($file, $data) {
    return @file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

$method = $_SERVER['REQUEST_METHOD'];
$pathInfo = isset($_SERVER['PATH_INFO']) ? trim($_SERVER['PATH_INFO'], '/') : '';
$packageId = isset($_GET['id']) ? trim($_GET['id']) : ($pathInfo ? $pathInfo : null);

// 1. GET: Fetch all or single package
if ($method === 'GET') {
    $packages = readPackages($DB_FILE);

    if ($packageId) {
        foreach ($packages as $pkg) {
            if (($pkg['id'] ?? '') === $packageId || ($pkg['slug'] ?? '') === $packageId) {
                echo json_encode(['package' => $pkg]);
                exit;
            }
        }
        http_response_code(404);
        echo json_encode(['error' => 'Package not found']);
        exit;
    }

    echo json_encode(['packages' => $packages]);
    exit;
}

$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true) ?: [];

// 2. POST: Create package
if ($method === 'POST') {
    $packages = readPackages($DB_FILE);
    $id = 'pkg-' . (count($packages) + 1);
    $newPkg = array_merge([
        'id' => $id,
        'title' => 'New Tour Package',
        'slug' => 'new-tour-' . time(),
        'category' => 'international',
        'destination' => 'Dubai, UAE',
        'durationDays' => 5,
        'durationNights' => 4,
        'basePrice' => 50000,
        'discountedPrice' => 45000,
        'featured' => true,
        'active' => true,
        'heroImage' => 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80'
    ], $input);

    $packages[] = $newPkg;
    writePackages($DB_FILE, $packages);

    echo json_encode(['success' => true, 'package' => $newPkg]);
    exit;
}

// 3. PUT / PATCH: Update package
if ($method === 'PUT' || $method === 'PATCH') {
    $targetId = $packageId ?: ($input['id'] ?? null);
    if (!$targetId) {
        http_response_code(400);
        echo json_encode(['error' => 'Package ID is required']);
        exit;
    }

    $packages = readPackages($DB_FILE);
    $found = false;
    $updatedPkg = null;

    foreach ($packages as $idx => $p) {
        if (($p['id'] ?? '') === $targetId || ($p['slug'] ?? '') === $targetId) {
            $packages[$idx] = array_merge($p, $input);
            $updatedPkg = $packages[$idx];
            $found = true;
            break;
        }
    }

    if (!$found) {
        http_response_code(404);
        echo json_encode(['error' => 'Package not found']);
        exit;
    }

    writePackages($DB_FILE, $packages);
    echo json_encode(['success' => true, 'package' => $updatedPkg]);
    exit;
}

// 4. DELETE: Delete package
if ($method === 'DELETE') {
    if (!$packageId) {
        http_response_code(400);
        echo json_encode(['error' => 'Package ID is required']);
        exit;
    }

    $packages = readPackages($DB_FILE);
    $filtered = array_values(array_filter($packages, function($p) use ($packageId) {
        return ($p['id'] ?? '') !== $packageId && ($p['slug'] ?? '') !== $packageId;
    }));

    writePackages($DB_FILE, $filtered);
    echo json_encode(['success' => true, 'message' => 'Package deleted successfully']);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
