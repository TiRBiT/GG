CREATE DATABASE IF NOT EXISTS photostudio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE photostudio;

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager') DEFAULT 'manager',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL,
    duration_minutes INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE studios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    capacity INT,
    equipment TEXT,
    base_price_per_hour DECIMAL(10,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE photographers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    specialization VARCHAR(100),
    experience_years INT,
    portfolio_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    hourly_rate DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    booking_reference VARCHAR(20) UNIQUE NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    service_id INT,
    studio_id INT,
    photographer_id INT,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    total_duration INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
    special_requests TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (service_id) REFERENCES services(id),
    FOREIGN KEY (studio_id) REFERENCES studios(id),
    FOREIGN KEY (photographer_id) REFERENCES photographers(id),
    
    INDEX idx_booking_date (booking_date),
    INDEX idx_status (status),
    INDEX idx_customer_email (customer_email)
);

CREATE TABLE working_hours (
    id INT PRIMARY KEY AUTO_INCREMENT,
    day_of_week TINYINT NOT NULL, 
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,
    is_working_day BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

    id INT PRIMARY KEY AUTO_INCREMENT,
    blocked_date DATE NOT NULL,
    reason VARCHAR(255),
    full_day BOOLEAN DEFAULT TRUE,
    start_time TIME,
    end_time TIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_blocked_date (blocked_date)
);

CREATE TABLE pricing_rules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    rule_type ENUM('weekend_surcharge', 'holiday_surcharge', 'peak_hours', 'discount') NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    multiplier DECIMAL(5,2) DEFAULT 1.0, 
    applicable_days VARCHAR(50), 
    start_time TIME,
    end_time TIME,
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    booking_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'online', 'bank_transfer') NOT NULL,
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    transaction_id VARCHAR(100),
    payment_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    
    INDEX idx_payment_status (payment_status),
    INDEX idx_transaction_id (transaction_id)
);
CREATE TABLE portfolio_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(500) NOT NULL,
    category ENUM('portrait', 'wedding', 'commercial', 'family', 'fashion') NOT NULL,
    tags JSON,
    is_featured BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_category (category),
    INDEX idx_featured (is_featured)
);

CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    booking_id INT,
    customer_name VARCHAR(100) NOT NULL,
    rating TINYINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    
    INDEX idx_rating (rating),
    INDEX idx_approved (is_approved)
);

INSERT INTO services (name, description, base_price, duration_minutes) VALUES
('Портретная съемка', 'Индивидуальные и семейные портреты в профессиональной студии', 3000.00, 60),
('Свадебная съемка', 'Полный день свадебной съемки с профессиональным фотографом', 15000.00, 480),
('Коммерческая съемка', 'Съемка для бизнеса, каталогов и рекламных материалов', 8000.00, 120),
('Семейная фотосессия', 'Съемка для всей семьи в уютной атмосфере', 5000.00, 90),
('Love Story', 'Романтическая съемка для пар', 4000.00, 60);

INSERT INTO studios (name, description, capacity, equipment, base_price_per_hour) VALUES
('Основная студия', 'Просторная студия 100м² с естественным светом', 10, 'Профессиональный свет, различные фоны, реквизит', 2000.00),
('Малая студия', 'Уютная студия 50м² для индивидуальных съемок', 5, 'Базовый свет, компактные фоны', 1500.00),
('Премиум лофт', 'Стильный лофт с панорамными окнами', 15, 'Премиум оборудование, дизайнерский интерьер', 3500.00);

INSERT INTO photographers (name, email, phone, specialization, experience_years, hourly_rate) VALUES
('Анна Иванова', 'anna@lumiere-studio.ru', '+79991234567', 'Портретная, семейная съемка', 5, 2000.00),
('Михаил Петров', 'mikhail@lumiere-studio.ru', '+79991234568', 'Свадебная, коммерческая съемка', 8, 2500.00),
('Елена Смирнова', 'elena@lumiere-studio.ru', '+79991234569', 'Fashion, beauty съемка', 6, 2200.00);

INSERT INTO working_hours (day_of_week, open_time, close_time, is_working_day) VALUES
(1, '09:00:00', '22:00:00', TRUE),  
(2, '09:00:00', '22:00:00', TRUE),  
(3, '09:00:00', '22:00:00', TRUE),  
(4, '09:00:00', '22:00:00', TRUE),  
(5, '09:00:00', '22:00:00', TRUE),  
(6, '10:00:00', '20:00:00', TRUE),  
(0, '10:00:00', '20:00:00', TRUE);  

INSERT INTO pricing_rules (rule_type, name, description, multiplier, applicable_days) VALUES
('weekend_surcharge', 'Надбавка за выходные', 'Дополнительная плата за бронирование в выходные дни', 1.2, '6,0'),
('peak_hours', 'Пиковые часы', 'Надбавка за вечерние часы (18:00-22:00)', 1.15, '1,2,3,4,5');

INSERT INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@lumiere-studio.ru', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

CREATE VIEW booking_details AS
SELECT 
    b.*,
    s.name as service_name,
    st.name as studio_name,
    p.name as photographer_name,
    py.payment_status
FROM bookings b
LEFT JOIN services s ON b.service_id = s.id
LEFT JOIN studios st ON b.studio_id = st.id
LEFT JOIN photographers p ON b.photographer_id = p.id
LEFT JOIN payments py ON b.id = py.booking_id;

DELIMITER //
CREATE PROCEDURE CheckAvailability(IN check_date DATE, IN start_time TIME, IN duration_minutes INT)
BEGIN
    DECLARE end_time TIME;
    SET end_time = ADDTIME(start_time, SEC_TO_TIME(duration_minutes * 60));
    
    SELECT 
        COUNT(*) as conflicting_bookings
    FROM bookings 
    WHERE booking_date = check_date 
    AND status IN ('confirmed', 'pending')
    AND (
        (start_time BETWEEN start_time AND SUBTIME(end_time, '00:01:00')) OR
        (end_time BETWEEN ADDTIME(start_time, '00:01:00') AND end_time) OR
        (start_time <= start_time AND end_time >= end_time)
    );
END //
DELIMITER ;