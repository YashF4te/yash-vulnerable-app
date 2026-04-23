const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const session = require('express-session');
const fs = require('fs');

const app = express();

// Configure multer for file uploads (INTENTIONALLY INSECURE - NO VALIDATION)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './public/uploads/');
    },
    filename: (req, file, cb) => {
        // No validation - accepts any filename including dangerous ones
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage }); // No file type filtering!

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));
app.use(express.static('views'));

// Session configuration (INTENTIONALLY WEAK)
app.use(session({
    secret: 'secret', // Hardcoded secret
    resave: true,
    saveUninitialized: true,
    cookie: { secure: false, httpOnly: false } // Not secure
}));

// Database connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "vulnapp",
    authPlugin: 'mysql_native_password'
});

db.connect(err => {
    if (err) throw err;
    console.log("Database connected");
    initializeDatabase();
});

// Initialize database tables if they don't exist
function initializeDatabase() {
    // Users table
    const createUsersTable = `
        CREATE TABLE IF NOT EXISTS users (
            id INT PRIMARY KEY AUTO_INCREMENT,
            username VARCHAR(50) UNIQUE,
            email VARCHAR(100),
            password VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    // Products table
    const createProductsTable = `
        CREATE TABLE IF NOT EXISTS products (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100),
            price DECIMAL(10, 2),
            description TEXT,
            image_path VARCHAR(255),
            uploaded_by INT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (uploaded_by) REFERENCES users(id)
        )
    `;
    
    db.query(createUsersTable, (err) => {
        if (err) console.error('Error creating users table:', err);
    });
    
    db.query(createProductsTable, (err) => {
        if (err) console.error('Error creating products table:', err);
    });
    
    // Insert sample products
    const sampleProducts = [
        ['Laptop', 999.99, 'High-performance gaming laptop', '/images/laptop.jpg'],
        ['Phone', 799.99, 'Latest smartphone with 5G', '/images/phone.jpg'],
        ['Headphones', 199.99, 'Wireless noise-cancelling headphones', '/images/headphones.jpg'],
        ['Tablet', 499.99, '10-inch tablet with stylus support', '/images/tablet.jpg']
    ];
    
    sampleProducts.forEach(product => {
        const query = 'INSERT IGNORE INTO products (name, price, description, image_path, uploaded_by) VALUES (?, ?, ?, ?, NULL)';
        db.query(query, product, (err) => {
            if (err) console.error('Error inserting sample product:', err);
        });
    });
}

// ==================== ROUTES ====================

// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/index.html'));
});

// Login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/login.html'));
});

// Register page
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/register.html'));
});

// Shop page
app.get('/shop', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'views/shop.html'));
});

// Upload page
app.get('/upload', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'views/upload.html'));
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// ==================== API ENDPOINTS ====================

// Check session status
app.get('/api/check-session', (req, res) => {
    if (req.session.userId) {
        res.json({ loggedIn: true, username: req.session.username });
    } else {
        res.json({ loggedIn: false });
    }
});

// Register endpoint
app.post('/register', (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
        return res.json({ success: false, message: 'All fields are required' });
    }
    
    // VULNERABILITY: Weak password storage - stored in plain text!
    const query = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
    db.query(query, [username, email, password], (err) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.json({ success: false, message: 'Username already exists' });
            }
            return res.json({ success: false, message: 'Registration failed' });
        }
        res.json({ success: true, message: 'Registration successful' });
    });
});

// Login endpoint - VULNERABLE TO SQL INJECTION
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.json({ success: false, message: 'Username and password required' });
    }
    
    // VULNERABILITY: SQL Injection - User input is directly concatenated into query
    // Try logging in with: admin' --
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    db.query(query, (err, results) => {
        if (err) {
            return res.json({ success: false, message: 'Database error', error: err.message });
        }
        
        if (results.length > 0) {
            // VULNERABILITY: Broken authentication - weak session management
            req.session.userId = results[0].id;
            req.session.username = results[0].username;
            res.json({ success: true, message: 'Login successful' });
        } else {
            res.json({ success: false, message: 'Invalid credentials' });
        }
    });
});

// Search endpoint - VULNERABLE TO XSS
app.get('/api/search', (req, res) => {
    const searchQuery = req.query.q || '';
    
    if (!req.session.userId) {
        return res.json({ results: [] });
    }
    
    // VULNERABILITY: XSS - Search query is directly reflected in results without escaping
    const query = `SELECT id, name, price, description, image_path FROM products WHERE name LIKE ? OR description LIKE ?`;
    const searchTerm = `%${searchQuery}%`;
    
    db.query(query, [searchTerm, searchTerm], (err, results) => {
        if (err) {
            return res.json({ results: [], error: err.message });
        }
        
        // VULNERABILITY: XSS - The search query is reflected directly in response
        const products = results.map(product => ({
            ...product,
            name: product.name,
            description: product.description,
        }));
        
        res.json({ 
            results: products,
            searchTerm: searchQuery // VULNERABLE: Search term reflected without escaping
        });
    });
});

// File upload endpoint - VULNERABLE TO INSECURE FILE UPLOAD
app.post('/upload', upload.single('productImage'), (req, res) => {
    if (!req.session.userId) {
        return res.json({ success: false, message: 'Not authenticated' });
    }
    
    const { productName, productPrice, productDescription } = req.body;
    
    if (!productName || !productPrice || !productDescription || !req.file) {
        return res.json({ success: false, message: 'All fields are required' });
    }
    
    // VULNERABILITY: Insecure file upload
    // - No file type validation
    // - File is stored in web-accessible directory
    // - Original filename is preserved (can be .php, .js, etc.)
    // - No file size limit
    
    const imagePath = `/uploads/${req.file.filename}`;
    const query = 'INSERT INTO products (name, price, description, image_path, uploaded_by) VALUES (?, ?, ?, ?, ?)';
    
    db.query(query, [productName, productPrice, productDescription, imagePath, req.session.userId], (err) => {
        if (err) {
            // Clean up uploaded file on error
            fs.unlink(req.file.path, () => {});
            return res.json({ success: false, message: 'Upload failed' });
        }
        
        res.json({ success: true, message: 'Product uploaded successfully', filePath: imagePath });
    });
});

// ==================== ERROR HANDLING ====================

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(3000, () => {
    console.log("🚀 Server running on http://localhost:3000");
    console.log("\n⚠️  INTENTIONAL VULNERABILITIES:");
    console.log("1. SQL Injection - POST /login");
    console.log("2. XSS - GET /api/search?q=<payload>");
    console.log("3. Insecure File Upload - POST /upload");
    console.log("4. Broken Authentication - Session not properly validated");
    console.log("5. Weak Password Storage - Plain text passwords\n");
});
