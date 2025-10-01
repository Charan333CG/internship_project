<?php
// Database configuration
$MYSQL_HOST = 'localhost';
$MYSQL_USER = 'root';
$MYSQL_PASS = '';
$MYSQL_DB = 'internship_app';

// Helper function to send JSON response
function sendResponse($success, $message, $data = []) {
    header('Content-Type: application/json');
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);
    exit;
}

// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Simple session verification using files
function verifySession($sessionId) {
    $sessionFile = __DIR__ . '/sessions/' . $sessionId . '.json';
    if (file_exists($sessionFile)) {
        $sessionData = json_decode(file_get_contents($sessionFile), true);
        // Check if session is not expired (1 hour)
        if (time() - $sessionData['created_at'] < 3600) {
            return $sessionData;
        } else {
            unlink($sessionFile); // Remove expired session
        }
    }
    return null;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sessionId = $_GET['session_id'] ?? '';
    $userId = $_GET['user_id'] ?? '';
    $action = $_GET['action'] ?? '';
    
    $sessionData = verifySession($sessionId);
    if (!$sessionData || $sessionData['user_id'] != $userId) {
        echo json_encode(['success' => false, 'message' => 'Invalid session', 'redirect' => true]);
        exit;
    }
    
    if ($action === 'get') {
        // Get profile from MySQL
        $mysqli = new mysqli($MYSQL_HOST, $MYSQL_USER, $MYSQL_PASS, $MYSQL_DB);
        
        $stmt = $mysqli->prepare("SELECT age, dob, contact, address FROM profiles WHERE user_id = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $stmt->bind_result($age, $dob, $contact, $address);
        
        if ($stmt->fetch()) {
            echo json_encode([
                'success' => true,
                'profile' => [
                    'age' => $age,
                    'dob' => $dob,
                    'contact' => $contact,
                    'address' => $address
                ]
            ]);
        } else {
            echo json_encode(['success' => true, 'profile' => []]);
        }
        
        $stmt->close();
        $mysqli->close();
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $sessionId = $_POST['session_id'] ?? '';
    $userId = $_POST['user_id'] ?? '';
    $age = $_POST['age'] ?? '';
    $dob = $_POST['dob'] ?? '';
    $contact = $_POST['contact'] ?? '';
    $address = $_POST['address'] ?? '';
    
    $sessionData = verifySession($sessionId);
    if (!$sessionData || $sessionData['user_id'] != $userId) {
        echo json_encode(['success' => false, 'message' => 'Invalid session', 'redirect' => true]);
        exit;
    }
    
    // Update profile in MySQL
    $mysqli = new mysqli($MYSQL_HOST, $MYSQL_USER, $MYSQL_PASS, $MYSQL_DB);
    
    $stmt = $mysqli->prepare("INSERT INTO profiles (user_id, age, dob, contact, address) 
                             VALUES (?, ?, ?, ?, ?) 
                             ON DUPLICATE KEY UPDATE 
                             age = VALUES(age), 
                             dob = VALUES(dob), 
                             contact = VALUES(contact), 
                             address = VALUES(address)");
    
    $stmt->bind_param("issss", $userId, $age, $dob, $contact, $address);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Profile updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error updating profile: ' . $stmt->error]);
    }
    
    $stmt->close();
    $mysqli->close();
}
?>