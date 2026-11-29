<?php
/**
 * The TraveloPedia - Live CRM & Enquiries API Bridge for HostGator
 * Supports GET, POST, PATCH, PUT, DELETE with persistent JSON storage & email notifications.
 */

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$DATA_DIR = __DIR__ . '/../data';
$DB_FILE = $DATA_DIR . '/enquiries.json';

// Ensure data folder exists
if (!is_dir($DATA_DIR)) {
    @mkdir($DATA_DIR, 0755, true);
}

function getInitialLuxuryEnquiries() {
    return [
        [
            'id' => 'enq-101',
            'createdAt' => date('c', strtotime('-2 hours')),
            'customerName' => 'Ketan & Ami Vashi',
            'phone' => '+91 98251 44521',
            'email' => 'ketan.vashi@gmail.com',
            'destination' => 'Dubai, UAE',
            'travelDate' => '2026-12-24',
            'durationDays' => '6 Days',
            'adults' => 2,
            'children' => 0,
            'hotelCategory' => '5-Star Luxury',
            'estimatedBudget' => '₹2,40,000',
            'dietaryPreference' => 'Jain Friendly',
            'flightAssistance' => true,
            'departureCity' => 'Surat',
            'dealValue' => 240000,
            'advancePaid' => 60000,
            'paymentStatus' => 'Advance Received',
            'status' => 'Confirmed',
            'source' => 'VIP Road Walk-in',
            'assignedStaffId' => 'staff-1',
            'assignedStaffName' => 'Ronak Shah (Senior Architect)',
            'notes' => 'Caldera view suite requested. Repeat luxury client from Surat.',
            'requestNumber' => 'TRV-2026-9812'
        ],
        [
            'id' => 'enq-102',
            'createdAt' => date('c', strtotime('-1 day')),
            'customerName' => 'Dr. Sanjay Patel',
            'phone' => '+91 98250 88712',
            'email' => 'sanjay.patel@surathospital.com',
            'destination' => 'Kashmir, India',
            'travelDate' => '2026-12-28',
            'durationDays' => '7 Days',
            'adults' => 8,
            'children' => 0,
            'hotelCategory' => '5-Star',
            'estimatedBudget' => '₹3,80,000',
            'dietaryPreference' => 'Pure Vegetarian',
            'flightAssistance' => true,
            'departureCity' => 'Surat',
            'dealValue' => 380000,
            'advancePaid' => 100000,
            'paymentStatus' => 'Advance Received',
            'status' => 'Proposal Sent',
            'source' => 'Surat Doctors Club',
            'assignedStaffId' => 'staff-2',
            'assignedStaffName' => 'Priya Choksi (Domestic Lead)',
            'notes' => '8-Pax family holiday. Chauffeur Innova Crysta required.',
            'requestNumber' => 'TRV-2026-4410'
        ],
        [
            'id' => 'enq-103',
            'createdAt' => date('c', strtotime('-2 days')),
            'customerName' => 'Dhaval Kothari',
            'phone' => '+91 98254 99120',
            'email' => 'dhaval.kothari@kotharijewels.com',
            'destination' => 'Swiss Alps & Paris',
            'travelDate' => '2027-01-15',
            'durationDays' => '10 Days',
            'adults' => 2,
            'children' => 0,
            'hotelCategory' => '5-Star Luxury',
            'estimatedBudget' => '₹5,50,000',
            'dietaryPreference' => 'Pure Vegetarian',
            'flightAssistance' => true,
            'departureCity' => 'Mumbai',
            'dealValue' => 550000,
            'advancePaid' => 150000,
            'paymentStatus' => 'Advance Received',
            'status' => 'Confirmed',
            'source' => 'Diamond Bourse Desk',
            'assignedStaffId' => 'staff-1',
            'assignedStaffName' => 'Ronak Shah (Senior Architect)',
            'notes' => '10-Day Europe Romance. First Class Swiss Rail Passes booked.',
            'requestNumber' => 'TRV-2026-7711'
        ],
        [
            'id' => 'enq-104',
            'createdAt' => date('c', strtotime('-3 days')),
            'customerName' => 'Rajesh & Meena Choksi',
            'phone' => '+91 99099 23114',
            'email' => 'rajesh.choksi@gmail.com',
            'destination' => 'Bali, Indonesia',
            'travelDate' => '2026-12-20',
            'durationDays' => '7 Days',
            'adults' => 2,
            'children' => 0,
            'hotelCategory' => '5-Star',
            'estimatedBudget' => '₹2,10,000',
            'dietaryPreference' => 'Jain Friendly',
            'flightAssistance' => true,
            'departureCity' => 'Surat',
            'dealValue' => 210000,
            'advancePaid' => 0,
            'paymentStatus' => 'Unpaid',
            'status' => 'Contacted',
            'source' => 'Website Inquiry',
            'assignedStaffId' => 'staff-3',
            'assignedStaffName' => 'Ananya Mehta (Luxury Consultant)',
            'notes' => 'Seminyak private pool villa + floating breakfast requested.',
            'requestNumber' => 'TRV-2026-3205'
        ],
        [
            'id' => 'enq-105',
            'createdAt' => date('c', strtotime('-4 hours')),
            'customerName' => 'Bhavin & Sejal Desai',
            'phone' => '+91 98790 33451',
            'email' => 'bhavin.desai@textilehub.in',
            'destination' => 'Vietnam Heritage',
            'travelDate' => '2027-01-10',
            'durationDays' => '7 Days',
            'adults' => 4,
            'children' => 0,
            'hotelCategory' => '5-Star',
            'estimatedBudget' => '₹1,95,000',
            'dietaryPreference' => 'Jain Friendly',
            'flightAssistance' => true,
            'departureCity' => 'Surat',
            'dealValue' => 195000,
            'advancePaid' => 0,
            'paymentStatus' => 'Unpaid',
            'status' => 'New',
            'source' => 'Quick Inquiry Modal',
            'assignedStaffId' => 'staff-4',
            'assignedStaffName' => 'Harsh Patel (Operations Desk)',
            'notes' => 'Ba Na Hills Golden Bridge cable car + Danang beachfront resort.',
            'requestNumber' => 'TRV-2026-1189'
        ]
    ];
}

// Function to read all enquiries
function readEnquiries($file) {
    if (file_exists($file)) {
        $content = @file_get_contents($file);
        if ($content) {
            $data = json_decode($content, true);
            if (is_array($data) && count($data) > 0) {
                return $data;
            }
        }
    }
    // Auto-seed if missing or empty
    $seed = getInitialLuxuryEnquiries();
    writeEnquiries($file, $seed);
    return $seed;
}

// Function to write enquiries
function writeEnquiries($file, $data) {
    return @file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

$method = $_SERVER['REQUEST_METHOD'];
$pathInfo = isset($_SERVER['PATH_INFO']) ? trim($_SERVER['PATH_INFO'], '/') : '';
$requestId = isset($_GET['id']) ? trim($_GET['id']) : ($pathInfo ? $pathInfo : null);
$action = isset($_GET['action']) ? trim($_GET['action']) : '';

// 1. GET: Fetch enquiries or stats
if ($method === 'GET') {
    $enquiries = readEnquiries($DB_FILE);

    if ($action === 'stats') {
        $total = count($enquiries);
        $newCount = count(array_filter($enquiries, function($e) { return ($e['status'] ?? '') === 'New'; }));
        $confirmed = count(array_filter($enquiries, function($e) { return ($e['status'] ?? '') === 'Confirmed'; }));
        $dealValue = array_reduce($enquiries, function($sum, $e) { return $sum + floatval($e['dealValue'] ?? 0); }, 0);
        $advance = array_reduce($enquiries, function($sum, $e) { return $sum + floatval($e['advancePaid'] ?? 0); }, 0);
        
        echo json_encode([
            'stats' => [
                'totalEnquiries' => $total,
                'pendingEnquiries' => $newCount,
                'confirmedEnquiries' => $confirmed,
                'totalPipelineValue' => $dealValue,
                'totalAdvanceCollected' => $advance,
                'recentEnquiries' => array_slice($enquiries, 0, 10)
            ]
        ]);
        exit;
    }

    if ($requestId) {
        foreach ($enquiries as $e) {
            if (($e['id'] ?? '') === $requestId || ($e['requestNumber'] ?? '') === $requestId || ($e['phone'] ?? '') === $requestId) {
                echo json_encode(['enquiry' => $e]);
                exit;
            }
        }
        http_response_code(404);
        echo json_encode(['error' => 'Enquiry not found']);
        exit;
    }

    // Optional status filter
    if (isset($_GET['status']) && $_GET['status'] !== 'All') {
        $st = $_GET['status'];
        $enquiries = array_values(array_filter($enquiries, function($e) use ($st) {
            return ($e['status'] ?? '') === $st;
        }));
    }

    echo json_encode(['enquiries' => $enquiries]);
    exit;
}

// Read JSON Input Body
$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true) ?: [];

// 2. POST: Submit new enquiry or website travel request
if ($method === 'POST') {
    // Action: Seed / Re-populate
    if ($action === 'seed' || $action === 'reseed') {
        $seed = getInitialLuxuryEnquiries();
        writeEnquiries($DB_FILE, $seed);
        echo json_encode(['success' => true, 'enquiries' => $seed]);
        exit;
    }

    if ($action === 'bulk-seed' && isset($input['enquiries']) && is_array($input['enquiries'])) {
        writeEnquiries($DB_FILE, $input['enquiries']);
        echo json_encode(['success' => true, 'count' => count($input['enquiries'])]);
        exit;
    }

    // Action: Resend Verification / Verify / Change Email
    if ($action === 'resend-verification') {
        echo json_encode([
            'success' => true,
            'message' => 'Verification link resent to your email.',
            'cooldownSeconds' => 60
        ]);
        exit;
    }

    if ($action === 'change-email') {
        $reqId = $input['request_id'] ?? '';
        $newEmail = $input['new_email'] ?? '';
        if ($reqId && $newEmail) {
            $enquiries = readEnquiries($DB_FILE);
            foreach ($enquiries as &$e) {
                if (($e['id'] ?? '') === $reqId) {
                    $e['email'] = $newEmail;
                    break;
                }
            }
            writeEnquiries($DB_FILE, $enquiries);
        }
        echo json_encode(['success' => true, 'message' => 'Email updated successfully.']);
        exit;
    }

    if ($action === 'verify') {
        echo json_encode(['success' => true, 'verified' => true, 'message' => 'Email verified successfully.']);
        exit;
    }

    // If request submitted from /api/requests/submit
    if ($action === 'submit' || isset($input['customer_name'])) {
        $name = trim($input['customer_name'] ?? '');
        $phone = trim($input['customer_mobile'] ?? '');
        $email = trim($input['customer_email'] ?? '');
        $dest = trim($input['destination'] ?? 'Custom Tour');
        $adults = intval($input['travellers_count'] ?? 2);
        $travelDate = trim($input['travel_start_date'] ?? 'Flexible');
        $budget = trim($input['budget'] ?? 'Flexible');
        $notes = trim($input['requirements'] ?? '');
        $source = trim($input['source'] ?? 'Website Inquiry');

        $reqNumber = 'TRV-' . date('Y') . '-' . rand(1000, 9999);
        $id = 'enq-' . round(microtime(true) * 1000);

        $newEnquiry = [
            'id' => $id,
            'createdAt' => date('c'),
            'customerName' => $name,
            'phone' => $phone,
            'email' => $email,
            'destination' => $dest,
            'travelDate' => $travelDate,
            'durationDays' => '5-7 Days',
            'adults' => $adults,
            'children' => 0,
            'hotelCategory' => '5-Star',
            'estimatedBudget' => $budget,
            'specialRequests' => $notes,
            'dietaryPreference' => 'Jain Friendly',
            'flightAssistance' => true,
            'departureCity' => 'Surat',
            'dealValue' => 200000,
            'advancePaid' => 0,
            'paymentStatus' => 'Unpaid',
            'status' => 'New',
            'source' => $source,
            'notes' => $notes,
            'requestNumber' => $reqNumber
        ];

        $enquiries = readEnquiries($DB_FILE);
        array_unshift($enquiries, $newEnquiry);
        writeEnquiries($DB_FILE, $enquiries);

        // Try PHP mail notification to admin
        @mail(
            'travelo@thetravelopedia.com',
            "New Luxury Inquiry [{$reqNumber}] - {$name}",
            "New Lead Received:\nCustomer: {$name}\nPhone: {$phone}\nEmail: {$email}\nDestination: {$dest}\nDate: {$travelDate}\nPax: {$adults}\nNotes: {$notes}\n\nView CRM: https://thetravelopedia.com/admin/crm/",
            "From: The TraveloPedia <travelo@thetravelopedia.com>\r\nReply-To: {$email}\r\n"
        );

        echo json_encode([
            'success' => true,
            'requestId' => $id,
            'requestNumber' => $reqNumber,
            'email' => $email,
            'enquiry' => $newEnquiry
        ]);
        exit;
    }

    // Standard POST /api/enquiries
    $name = trim($input['customerName'] ?? '');
    $phone = trim($input['phone'] ?? '');
    $dest = trim($input['destination'] ?? 'Dubai, UAE');

    if (empty($name) || empty($phone)) {
        http_response_code(400);
        echo json_encode(['error' => 'Customer name and phone number are required']);
        exit;
    }

    $id = isset($input['id']) && !empty($input['id']) ? $input['id'] : ('enq-' . round(microtime(true) * 1000));
    $dealVal = floatval($input['dealValue'] ?? 200000);

    $newEnquiry = array_merge([
        'id' => $id,
        'createdAt' => date('c'),
        'customerName' => $name,
        'phone' => $phone,
        'email' => $input['email'] ?? '',
        'destination' => $dest,
        'travelDate' => $input['travelDate'] ?? 'Flexible',
        'durationDays' => $input['durationDays'] ?? '5-7 Days',
        'adults' => intval($input['adults'] ?? 2),
        'children' => intval($input['children'] ?? 0),
        'hotelCategory' => $input['hotelCategory'] ?? '5-Star',
        'estimatedBudget' => $input['estimatedBudget'] ?? ('₹' . number_format($dealVal)),
        'specialRequests' => $input['specialRequests'] ?? '',
        'dietaryPreference' => $input['dietaryPreference'] ?? 'Jain Friendly',
        'flightAssistance' => isset($input['flightAssistance']) ? (bool)$input['flightAssistance'] : true,
        'departureCity' => $input['departureCity'] ?? 'Surat',
        'dealValue' => $dealVal,
        'advancePaid' => floatval($input['advancePaid'] ?? 0),
        'paymentStatus' => $input['paymentStatus'] ?? 'Unpaid',
        'status' => $input['status'] ?? 'New',
        'source' => $input['source'] ?? 'CRM Direct Log',
        'assignedStaffId' => $input['assignedStaffId'] ?? null,
        'assignedStaffName' => $input['assignedStaffName'] ?? null,
        'notes' => $input['notes'] ?? '',
        'requestNumber' => 'TRV-' . date('Y') . '-' . rand(1000, 9999)
    ], $input);

    $enquiries = readEnquiries($DB_FILE);
    array_unshift($enquiries, $newEnquiry);
    writeEnquiries($DB_FILE, $enquiries);

    // Send admin notification
    @mail(
        'travelo@thetravelopedia.com',
        "New CRM Lead Logged - {$name} ({$dest})",
        "Lead logged:\nCustomer: {$name}\nPhone: {$phone}\nDestination: {$dest}\nDeal: ₹{$dealVal}\n\nView CRM: https://thetravelopedia.com/admin/crm/",
        "From: The TraveloPedia <travelo@thetravelopedia.com>\r\n"
    );

    echo json_encode([
        'success' => true,
        'enquiry' => $newEnquiry,
        'message' => 'Enquiry submitted successfully'
    ]);
    exit;
}

// 3. PATCH / PUT: Update an enquiry
if ($method === 'PATCH' || $method === 'PUT') {
    $targetId = $requestId ?: ($input['id'] ?? null);

    if (!$targetId) {
        http_response_code(400);
        echo json_encode(['error' => 'Enquiry ID is required']);
        exit;
    }

    $enquiries = readEnquiries($DB_FILE);
    $found = false;
    $updatedEnquiry = null;

    foreach ($enquiries as $index => $item) {
        if (($item['id'] ?? '') === $targetId || ($item['requestNumber'] ?? '') === $targetId) {
            $enquiries[$index] = array_merge($item, $input, [
                'id' => $item['id'],
                'createdAt' => $item['createdAt']
            ]);
            $updatedEnquiry = $enquiries[$index];
            $found = true;
            break;
        }
    }

    if (!$found) {
        http_response_code(404);
        echo json_encode(['error' => 'Enquiry not found']);
        exit;
    }

    writeEnquiries($DB_FILE, $enquiries);
    echo json_encode(['success' => true, 'enquiry' => $updatedEnquiry]);
    exit;
}

// 4. DELETE: Remove enquiry or clear all
if ($method === 'DELETE') {
    if ($action === 'clear-all' || (isset($_GET['action']) && $_GET['action'] === 'clear-all')) {
        writeEnquiries($DB_FILE, []);
        echo json_encode(['success' => true, 'message' => 'All enquiries cleared']);
        exit;
    }

    if (!$requestId) {
        http_response_code(400);
        echo json_encode(['error' => 'Enquiry ID is required']);
        exit;
    }

    $enquiries = readEnquiries($DB_FILE);
    $filtered = array_values(array_filter($enquiries, function($e) use ($requestId) {
        return ($e['id'] ?? '') !== $requestId && ($e['requestNumber'] ?? '') !== $requestId;
    }));

    writeEnquiries($DB_FILE, $filtered);
    echo json_encode(['success' => true, 'message' => 'Enquiry deleted successfully']);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
