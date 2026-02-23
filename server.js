const express = require('express');
const connection = require('./database'); // Your existing database connection

const app = express();
const PORT = 3000;

// Middleware to parse JSON data from forms
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the HTML form
app.get('/form', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// 📋 GET all users
app.get('/users', (req, res) => {
    connection.query('SELECT * FROM users', (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).json({ error: 'Database error' });
            return;
        }
        res.json(results);
    });
});

// 📋 POST new user (receives data from HTML form)
app.post('/users', (req, res) => {
    const { name, email } = req.body;
    
    console.log('Received from form:', { name, email }); // Debug log
    
    if (!name || !email) {
        res.status(400).json({ error: 'Name and email are required' });
        return;
    }
    
    connection.query(
        'INSERT INTO users (name, email) VALUES (?, ?)',
        [name, email],
        (err, results) => {
            if (err) {
                console.error(err);
                res.status(500).json({ error: 'Database error' });
                return;
            }
            res.status(201).json({ 
                id: results.insertId, 
                name, 
                email,
                message: 'User created successfully' 
            });
        }
    );
});

// 📋 GET single user by ID
app.get('/users/:id', (req, res) => {
    const userId = req.params.id;
    connection.query('SELECT * FROM users WHERE id = ?', [userId], (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).json({ error: 'Database error' });
            return;
        }
        if (results.length === 0) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json(results[0]);
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`View form at http://localhost:${PORT}/form`);
    console.log(`View users at http://localhost:${PORT}/users`);
});