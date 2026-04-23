# Project Setup Complete! ✅

## Vulnerable Shopping Web Application

This project has been successfully converted into a comprehensive vulnerable web application demonstrating 5 major OWASP vulnerabilities.

## What's Been Created

### 📁 Project Structure
```
vulnerable-app/
├── server.js                 # Main Express server with all vulnerable endpoints
├── package.json             # Dependencies (express, mysql, multer, express-session)
├── VULNERABILITIES.md       # Detailed vulnerability documentation
├── TESTING_GUIDE.md        # Step-by-step testing instructions
├── DATABASE_SETUP.md       # SQL setup instructions
├── start.bat               # Windows startup script
├── start.sh                # Linux/Mac startup script
│
├── views/                  # HTML templates
│   ├── index.html         # Home page
│   ├── login.html         # Login (SQL Injection)
│   ├── register.html      # Registration (Weak passwords)
│   ├── shop.html          # Shop page (XSS vulnerability)
│   └── upload.html        # File upload (Insecure upload)
│
└── public/
    └── uploads/           # Uploaded files directory
```

## 5 Intentional Vulnerabilities

### 1. **SQL Injection** ⚠️ CRITICAL
- **Location:** Login form (`/login`)
- **How to Exploit:** Username: `admin' --` Password: anything
- **Impact:** Bypass authentication, extract sensitive data

### 2. **Cross-Site Scripting (XSS)** ⚠️ HIGH
- **Location:** Search bar (`/api/search`)
- **How to Exploit:** Search: `<img src=x onerror="alert('XSS')">`
- **Impact:** Steal cookies, hijack sessions, perform actions as user

### 3. **Insecure File Upload** ⚠️ CRITICAL
- **Location:** Upload page (`/upload`)
- **How to Exploit:** Upload PHP, JS, or executable files
- **Impact:** Remote code execution, server compromise

### 4. **Broken Authentication** ⚠️ CRITICAL
- **Location:** Session management (all protected pages)
- **Issues:** Weak secrets, cookies not HTTP-only, no CSRF
- **Impact:** Session hijacking, unauthorized access

### 5. **Weak Password Storage** ⚠️ HIGH
- **Location:** User registration (`/register`)
- **Issue:** Passwords stored in plain text
- **Impact:** Complete user account compromise if DB breached

## Quick Start

### Prerequisites
- Node.js installed
- MySQL running locally
- All npm packages installed

### 1. Create Database
```bash
# Open MySQL and run:
CREATE DATABASE vulnapp;
# Then run the SQL from DATABASE_SETUP.md
```

### 2. Start Server
```bash
# Windows:
start.bat

# Linux/Mac:
bash start.sh

# Or manually:
node server.js
```

### 3. Access Application
Open browser: `http://localhost:3000`

### 4. Test Vulnerabilities

**SQL Injection:**
- Go to Login
- Username: `admin' --`
- Password: anything
- ✅ You should bypass authentication

**XSS:**
- Login first (use admin/admin123)
- Go to Shop
- Search: `<img src=x onerror="alert('XSS Found')">`
- ✅ Alert box should appear

**File Upload:**
- Go to Upload
- Create a text file with PHP code: `<?php phpinfo(); ?>`
- Upload it
- ✅ File should be accessible at `/uploads/filename`

**Weak Authentication:**
- Open DevTools (F12)
- Go to Application → Cookies
- ✅ See `connect.sid` cookie (not HTTP-only)

**Weak Passwords:**
- Register a new account
- Check database: `SELECT * FROM users;`
- ✅ Password visible in plain text!

## Testing Tools

- **Burp Suite** - Intercept and modify requests
- **SQLMap** - Automated SQL injection testing
- **OWASP ZAP** - Automated vulnerability scanning
- **curl** - Command-line testing

## Documentation Files

- **VULNERABILITIES.md** - Detailed explanation of each vulnerability
- **TESTING_GUIDE.md** - Step-by-step testing instructions with payloads
- **DATABASE_SETUP.md** - SQL schema and setup instructions

## Security Notes

⚠️ **This is for educational use only!**
- Only run in isolated environments
- Do not expose to the internet
- Do not use with real user data
- For authorized security testing only

## Sample Credentials

| Username | Password | Email |
|----------|----------|-------|
| admin | admin123 | admin@example.com |
| user | password123 | user@example.com |

## Next Steps

1. ✅ Start the server
2. ✅ Test SQL Injection in login
3. ✅ Test XSS in search
4. ✅ Test file upload with malicious files
5. ✅ Review the code to understand vulnerabilities
6. ✅ Read TESTING_GUIDE.md for detailed instructions

## Learn More

- 📚 [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- 🔒 [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- 🛡️ [PortSwigger Web Security Academy](https://portswigger.net/web-security)

---

**Enjoy learning! Be responsible! 🛡️**
