# Vulnerable Shopping Web Application

An intentionally vulnerable web application built for security learning and testing purposes. This application demonstrates common OWASP Top 10 vulnerabilities.

## ⚠️ WARNING

**This application contains intentional security vulnerabilities and should ONLY be used for educational and authorized security testing purposes.** Do NOT use in production or with real user data.

## Vulnerabilities Included

### 1. **SQL Injection** (Login Page)
**Location:** `/login` endpoint  
**Vulnerable Code:**
```javascript
const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
```

**How to Test:**
- Login page URL: `http://localhost:3000/login`
- Username: `admin' --`
- Password: (any value)
- This bypasses authentication by commenting out the password check

**Risk:** Attackers can bypass authentication, extract data, or modify/delete database records.

---

### 2. **Cross-Site Scripting (XSS)** (Search Bar)
**Location:** `/api/search` endpoint  
**Vulnerable Code:**
The search query is reflected directly in the response without HTML encoding.

**How to Test:**
1. Login with any account
2. Go to Shop page
3. In search bar, enter: `<img src=x onerror="alert('XSS Vulnerability Found')">`
4. The JavaScript will execute

**Risk:** Attackers can steal cookies, hijack sessions, or perform actions on behalf of users.

---

### 3. **Insecure File Upload** (Upload Page)
**Location:** `/upload` endpoint  
**Vulnerable Code:**
```javascript
const upload = multer({ storage: storage }); // No file type filtering!
```

**How to Test:**
1. Login to account
2. Go to Upload Product page
3. Try uploading:
   - A `.php` file (create a PHP shell)
   - A `.js` file
   - An `.html` file with JavaScript
4. Files are saved in `public/uploads/` and are web-accessible

**Risk:** Attackers can upload malicious scripts, executables, or backdoors to take over the server.

---

### 4. **Broken Authentication** (Session Management)
**Location:** Session handling in `server.js`  
**Vulnerable Code:**
```javascript
app.use(session({
    secret: 'secret', // Hardcoded, weak secret
    resave: true,
    saveUninitialized: true,
    cookie: { secure: false, httpOnly: false } // Not secure
}));
```

**Issues:**
- Session secret is hardcoded and weak
- Cookies are not HTTP-only (accessible to JavaScript)
- No CSRF protection
- Minimal session validation

**Risk:** Session hijacking, CSRF attacks, and privilege escalation.

---

### 5. **Weak Password Storage** (Registration)
**Location:** `/register` endpoint  
**Vulnerable Code:**
```javascript
const query = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
db.query(query, [username, email, password], (err) => { // Plain text!
```

**Issue:** Passwords are stored in plain text in the database.

**Risk:** If database is compromised, all user passwords are exposed. No hashing or salting.

---

## Installation & Setup

### Prerequisites
- Node.js (v14+)
- MySQL Server running locally
- npm

### Steps

1. **Clone the repository:**
```bash
cd vulnerable-app
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create database:**
Open MySQL and run:
```sql
CREATE DATABASE vulnapp;
USE vulnapp;

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(100),
    password VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100),
    price DECIMAL(10, 2),
    description TEXT,
    image_path VARCHAR(255),
    uploaded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- Sample data
INSERT INTO users (username, email, password) VALUES
('admin', 'admin@example.com', 'admin123'),
('user', 'user@example.com', 'password123');

INSERT INTO products (name, price, description, image_path, uploaded_by) VALUES
('Laptop', 999.99, 'High-performance gaming laptop', '/images/laptop.jpg', NULL),
('Phone', 799.99, 'Latest smartphone with 5G', '/images/phone.jpg', NULL),
('Headphones', 199.99, 'Wireless noise-cancelling headphones', '/images/headphones.jpg', NULL),
('Tablet', 499.99, '10-inch tablet with stylus support', '/images/tablet.jpg', NULL);
```

4. **Start the server:**
```bash
node server.js
```

5. **Access the application:**
Open your browser and go to `http://localhost:3000`

---

## Testing Payloads

### SQL Injection Test Cases
```
Username: admin' --
Username: ' OR '1'='1
Username: admin' OR '1'='1' --
```

### XSS Test Payloads
```html
<img src=x onerror="alert('XSS')">
<script>alert('XSS')</script>
<svg onload="alert('XSS')">
<body onload="alert('XSS')">
<iframe src="javascript:alert('XSS')">
```

### File Upload Test
- Try uploading files with these extensions: `.php`, `.js`, `.html`, `.jsp`, `.exe`, `.sh`

---

## Application Structure

```
vulnerable-app/
├── server.js              # Main server with vulnerable endpoints
├── package.json           # Dependencies
├── views/                 # HTML templates
│   ├── index.html        # Home page
│   ├── login.html        # Login form (SQL Injection)
│   ├── register.html     # Registration form (Weak passwords)
│   ├── shop.html         # Shop page (XSS vulnerability)
│   └── upload.html       # Upload form (File upload vulnerability)
├── public/
│   └── uploads/          # File upload directory
└── DATABASE_SETUP.md     # Database setup instructions
```

---

## Key Features

✅ **SQL Injection** - Login form vulnerable to SQL injection attacks  
✅ **XSS Vulnerability** - Search functionality reflects user input  
✅ **Insecure File Upload** - No file type validation  
✅ **Broken Authentication** - Weak session management  
✅ **Weak Password Storage** - Plain text password storage  
✅ **No CSRF Protection** - Missing anti-CSRF tokens  
✅ **Hardcoded Credentials** - Database credentials in code  

---

## Educational Purpose

This application is designed to teach security professionals and developers about:
- Common web application vulnerabilities
- Exploitation techniques
- Defensive coding practices
- Secure software development

---

## Disclaimer

This application should only be used in controlled environments for authorized security testing and educational purposes. Unauthorized access to computer systems is illegal. The creators are not responsible for any misuse.

---

## Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)

---

## Contact

For questions or improvements, feel free to open an issue or submit a pull request.
