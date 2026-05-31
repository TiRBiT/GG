<?php
class Database {
    private $host = "localhost";
    private $db_name = "photostudio";
    private $username = "root";
    private $password = "";
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4", 
                                $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
        }
        return $this->conn;
    }
}

function generateBookingReference() {
    return 'BK' . date('Ymd') . strtoupper(substr(uniqid(), -6));
}

function validateBookingData($data) {
    $errors = [];

    if (empty($data['customer_name'])) {
        $errors[] = "Имя обязательно для заполнения";
    }

    if (empty($data['customer_email']) || !filter_var($data['customer_email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = "Введите корректный email";
    }

    if (empty($data['customer_phone'])) {
        $errors[] = "Телефон обязателен для заполнения";
    }

    if (empty($data['booking_date'])) {
        $errors[] = "Дата бронирования обязательна";
    }

    if (empty($data['start_time'])) {
        $errors[] = "Время начала обязательно";
    }

    return $errors;
}
?>