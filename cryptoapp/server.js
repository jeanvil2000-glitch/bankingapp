// server.js
const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('.'));

// Initialize SQLite Database
const db = new sqlite3.Database('./users.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        
        // Create users table if it doesn't exist
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            address TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Error creating table:', err.message);
            } else {
                console.log('Users table ready.');
                // Insert default users if table is empty
                initializeDefaultUsers();
            }
        });
    }
});

// Function to initialize default users
function initializeDefaultUsers() {
    const checkUsers = `SELECT COUNT(*) as count FROM users`;
    db.get(checkUsers, (err, row) => {
        if (err) {
            console.error('Error checking users:', err.message);
            return;
        }
        
        if (row.count === 0) {
            const defaultUsers = [
                ['user1', 'password1', 'user1@example.com', 'John', 'Doe', '123-456-7890', '123 Main St'],
                ['user2', 'password2', 'user2@example.com', 'Jane', 'Smith', '123-456-7891', '456 Oak Ave'],
                ['admin', 'admin123', 'admin@example.com', 'Admin', 'User', '123-456-7892', '789 Admin Blvd']
            ];
            
            const insertUser = `INSERT INTO users (username, password, email, first_name, last_name, phone, address) 
                               VALUES (?, ?, ?, ?, ?, ?, ?)`;
            
            defaultUsers.forEach(user => {
                db.run(insertUser, user, function(err) {
                    if (err) {
                        console.error('Error inserting default user:', err.message);
                    } else {
                        console.log(`Default user ${user[0]} inserted with ID: ${this.lastID}`);
                    }
                });
            });
        }
    });
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/AccountPage.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'AccountPage.html'));
});

// Login API endpoint
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    const sql = `SELECT id, username, email, first_name, last_name, phone, address FROM users WHERE username = ? AND password = ?`;
    
    db.get(sql, [username, password], (err, row) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }
        
        if (row) {
            res.json({
                success: true,
                message: 'Login successful',
                user: row
            });
        } else {
            res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }
    });
});

// Create Account API endpoint
app.post('/create-account', (req, res) => {
    const { firstName, lastName, phone, address, email, username, password } = req.body;
    
    // First check if username already exists
    const checkUsername = `SELECT id FROM users WHERE username = ?`;
    
    db.get(checkUsername, [username], (err, row) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }
        
        if (row) {
            return res.status(400).json({
                success: false,
                message: 'Username already exists'
            });
        }
        
        // Check if email already exists
        const checkEmail = `SELECT id FROM users WHERE email = ?`;
        db.get(checkEmail, [email], (err, row) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }
            
            if (row) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already registered'
                });
            }
            
            // Insert new user
            const insertUser = `INSERT INTO users (username, password, email, first_name, last_name, phone, address) 
                               VALUES (?, ?, ?, ?, ?, ?, ?)`;
            
            db.run(insertUser, [username, password, email, firstName, lastName, phone, address], function(err) {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error creating account'
                    });
                }
                
                res.json({
                    success: true,
                    message: 'Account created successfully',
                    userId: this.lastID
                });
            });
        });
    });
});

// Get all users (for testing purposes)
app.get('/users', (req, res) => {
    const sql = `SELECT id, username, email, first_name, last_name, phone, address, created_at FROM users`;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }
        
        res.json({
            success: true,
            users: rows
        });
    });
});

// Serve static files
app.use(express.static(path.join(__dirname)));

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Database connection closed.');
        process.exit(0);
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('\nTest credentials:');
    console.log('Username: user1, Password: password1');
    console.log('Username: user2, Password: password2');
    console.log('Username: admin, Password: admin123');
    console.log('\nDatabase file: users.db');
});
