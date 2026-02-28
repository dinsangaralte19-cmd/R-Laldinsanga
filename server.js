/* ==========================================
   R. Laldinsanga — Express Backend Server
   ========================================== */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Path to the JSON file that stores messages ----
const DATA_DIR = path.join(__dirname, 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

// ---- Middleware ----
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Serve static frontend files ----
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---- Utility: Ensure data directory and file exist ----
function ensureDataFile() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(MESSAGES_FILE)) {
        fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
}

// ---- Utility: Read messages from JSON file ----
function readMessages() {
    ensureDataFile();
    try {
        const data = fs.readFileSync(MESSAGES_FILE, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

// ---- Utility: Write messages to JSON file ----
function writeMessages(messages) {
    ensureDataFile();
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');
}

// ==========================================
// API ROUTES
// ==========================================

/**
 * POST /contact
 * Accepts { name, email, message } and saves to messages.json
 */
app.post('/contact', (req, res) => {
    try {
        const { name, email, message } = req.body;

        // --- Validation ---
        const errors = [];

        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            errors.push('Name is required.');
        }

        if (!email || typeof email !== 'string' || email.trim().length === 0) {
            errors.push('Email is required.');
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                errors.push('Please provide a valid email address.');
            }
        }

        if (!message || typeof message !== 'string' || message.trim().length === 0) {
            errors.push('Message is required.');
        } else if (message.trim().length < 10) {
            errors.push('Message must be at least 10 characters.');
        }

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                error: errors.join(' ')
            });
        }

        // --- Save message ---
        const newMessage = {
            id: Date.now(),
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
            timestamp: new Date().toISOString()
        };

        const messages = readMessages();
        messages.push(newMessage);
        writeMessages(messages);

        console.log(`✉  New message from ${newMessage.name} (${newMessage.email})`);

        return res.status(200).json({
            success: true,
            message: 'Thank you! Your message has been received.'
        });

    } catch (err) {
        console.error('Error saving message:', err);
        return res.status(500).json({
            success: false,
            error: 'Internal server error. Please try again later.'
        });
    }
});

/**
 * GET /messages
 * (Optional) View all saved messages — useful for admin/debug
 */
app.get('/messages', (req, res) => {
    try {
        const messages = readMessages();
        res.status(200).json({ success: true, count: messages.length, messages });
    } catch (err) {
        console.error('Error reading messages:', err);
        res.status(500).json({ success: false, error: 'Could not retrieve messages.' });
    }
});

// ---- Serve index.html for all other routes (SPA fallback) ----
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// ==========================================
// START SERVER
// ==========================================
app.listen(PORT, () => {
    console.log(`\n🌿  R. Laldinsanga Portfolio Server`);
    console.log(`   Running at http://localhost:${PORT}`);
    console.log(`   Press Ctrl+C to stop.\n`);
});
