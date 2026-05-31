<?php
header('Content-Type: application/json');
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $database = new Database();
    $db = $database->getConnection();
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    $errors = validateBookingData($input);
    
    if (!empty($errors)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'errors' => $errors]);
        exit;
    }
    
    try {
        $db->beginTransaction();
        
        $service_stmt = $db->prepare("SELECT duration_minutes FROM services WHERE id = ?");
        $service_stmt->execute([$input['service_id']]);
        $service = $service_stmt->fetch(PDO::FETCH_ASSOC);
        
        $duration = $service['duration_minutes'] ?? 60;
        $end_time = date('H:i:s', strtotime($input['start_time']) + ($duration * 60));
        
        $availability_stmt = $db->prepare("CALL CheckAvailability(?, ?, ?)");
        $availability_stmt->execute([$input['booking_date'], $input['start_time'], $duration]);
        $conflicts = $availability_stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($conflicts['conflicting_bookings'] > 0) {
            throw new Exception("Выбранное время уже занято. Пожалуйста, выберите другое время.");
        }
        
        $total_amount = calculateTotalAmount($db, $input, $duration);
        
        $booking_reference = generateBookingReference();
        
        $booking_sql = "INSERT INTO bookings (
            booking_reference, customer_name, customer_email, customer_phone,
            service_id, studio_id, photographer_id, booking_date, start_time,
            end_time, total_duration, total_amount, special_requests
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $booking_stmt = $db->prepare($booking_sql);
        $booking_stmt->execute([
            $booking_reference,
            $input['customer_name'],
            $input['customer_email'],
            $input['customer_phone'],
            $input['service_id'],
            $input['studio_id'] ?? 1,
            $input['photographer_id'] ?? null,
            $input['booking_date'],
            $input['start_time'],
            $end_time,
            $duration,
            $total_amount,
            $input['special_requests'] ?? ''
        ]);
        
        $booking_id = $db->lastInsertId();
        
        $payment_sql = "INSERT INTO payments (booking_id, amount, payment_method) VALUES (?, ?, ?)";
        $payment_stmt = $db->prepare($payment_sql);
        $payment_stmt->execute([$booking_id, $total_amount, $input['payment_method'] ?? 'online']);
        
        $db->commit();
        
        sendConfirmationEmail($input, $booking_reference);
        
        echo json_encode([
            'success' => true,
            'booking_reference' => $booking_reference,
            'message' => 'Бронирование успешно создано!'
        ]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(400);
        echo json_encode(['success' => false, 'errors' => [$e->getMessage()]]);
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'errors' => ['Method not allowed']]);
}

function calculateTotalAmount($db, $data, $duration) {
    $base_price = 0;
    
    if (!empty($data['service_id'])) {
        $service_stmt = $db->prepare("SELECT base_price FROM services WHERE id = ?");
        $service_stmt->execute([$data['service_id']]);
        $service = $service_stmt->fetch(PDO::FETCH_ASSOC);
        $base_price = $service['base_price'] ?? 0;
    }
    
    $multiplier = 1.0;
    
    $booking_date = new DateTime($data['booking_date']);
    $day_of_week = $booking_date->format('w'); 
    
    if (in_array($day_of_week, [0, 6])) {
        $rule_stmt = $db->prepare("SELECT multiplier FROM pricing_rules WHERE rule_type = 'weekend_surcharge' AND is_active = 1");
        $rule_stmt->execute();
        $rule = $rule_stmt->fetch(PDO::FETCH_ASSOC);
        if ($rule) {
            $multiplier *= $rule['multiplier'];
        }
    }
    
    $start_time = strtotime($data['start_time']);
    if ($start_time >= strtotime('18:00:00') && $start_time < strtotime('22:00:00')) {
        $rule_stmt = $db->prepare("SELECT multiplier FROM pricing_rules WHERE rule_type = 'peak_hours' AND is_active = 1");
        $rule_stmt->execute();
        $rule = $rule_stmt->fetch(PDO::FETCH_ASSOC);
        if ($rule) {
            $multiplier *= $rule['multiplier'];
        }
    }
    
    return $base_price * $multiplier;
}

function sendConfirmationEmail($booking_data, $reference) {
    $to = $booking_data['customer_email'];
    $subject = "Подтверждение бронирования - Lumière Studio";
    $message = "
        <h2>Спасибо за бронирование!</h2>
        <p>Ваша фотосессия забронирована успешно.</p>
        <p><strong>Номер брони:</strong> $reference</p>
        <p><strong>Дата:</strong> {$booking_data['booking_date']}</p>
        <p><strong>Время:</strong> {$booking_data['start_time']}</p>
        <br>
        <p>С уважением,<br>Команда Lumière Studio</p>
    ";
        
    error_log("Confirmation email would be sent to: $to");
}
?>