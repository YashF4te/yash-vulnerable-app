# Vulnerable Shopping App - SQL Schema

Use this to set up the database if needed.

```sql
CREATE DATABASE IF NOT EXISTS vulnapp;
USE vulnapp;

-- Users table (INTENTIONALLY WEAK)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(100),
    password VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100),
    price DECIMAL(10, 2),
    description TEXT,
    image_path VARCHAR(255),
    uploaded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- Insert sample products
INSERT INTO products (name, price, description, image_path, uploaded_by) VALUES
('Laptop', 999.99, 'High-performance gaming laptop', '/images/laptop.jpg', NULL),
('Phone', 799.99, 'Latest smartphone with 5G', '/images/phone.jpg', NULL),
('Headphones', 199.99, 'Wireless noise-cancelling headphones', '/images/headphones.jpg', NULL),
('Tablet', 499.99, '10-inch tablet with stylus support', '/images/tablet.jpg', NULL);

-- Sample vulnerable user (for testing)
INSERT INTO users (username, email, password) VALUES
('admin', 'admin@example.com', 'admin123'),
('user', 'user@example.com', 'password123');
```
