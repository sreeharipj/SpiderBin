const express = require('express');
const cors = require('cors');
const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const path = require('path');
const { nanoid } = require('nanoid');
const { execSync } = require('child_process');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = 'SPIDER_SECRET_2021';
const DB_PATH = process.env.DB_PATH || './data/database.sqlite';

let db;

const ready = (async () => {
    const dataDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dataDir)){
        fs.mkdirSync(dataDir, { recursive: true });
    }
    db = await open({
        filename: DB_PATH,
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT,
            role TEXT,
            bio TEXT
        );
        CREATE TABLE IF NOT EXISTS pastes (
            id TEXT PRIMARY KEY,
            content TEXT,
            is_private INTEGER,
            owner_id INTEGER
        );
    `);

    // Seed Data
    const admin = await db.get("SELECT * FROM users WHERE username = 'admin'");
    if (!admin) {
        await db.run("INSERT INTO users (username, password, role) VALUES ('admin', 'admin_pass_not_used', 'admin')");
        const adminRecord = await db.get("SELECT id FROM users WHERE username = 'admin'");
        await db.run("INSERT INTO pastes (id, content, is_private, owner_id) VALUES (?, ?, ?, ?)", 
            [nanoid(8), "PROD_JWT_SECRET=SPIDER_SECRET_2021. Flag: SPDSK-{idor_private_paste_read_001}", 1, adminRecord.id]);
    }

    const reader = await db.get("SELECT * FROM users WHERE username = 'reader'");
    if (!reader) {
        await db.run("INSERT INTO users (username, password, role, bio) VALUES ('reader', 'Welcome1', 'user', 'Just a regular reader.')");
    }
})();

// Vuln 1: JWT "alg: none" Bypass
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.decode(token, { complete: true });
        if (decoded && decoded.header && decoded.header.alg === 'none') {
            // Bypass signature validation
            req.user = decoded.payload;
            return next();
        }
        
        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Admin role required' });
    }
};

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password]);
    if (user) {
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
        res.json({ token, user: { id: user.id, username: user.username, role: user.role, bio: user.bio } });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// Vuln 3: Mass Assignment
app.post('/api/users/profile', authMiddleware, async (req, res) => {
    const userRecord = await db.get("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (!userRecord) return res.status(404).json({ error: 'User not found' });

    // The Bug: Mass Assignment
    Object.assign(userRecord, req.body);
    
    await db.run("UPDATE users SET bio = ?, role = ? WHERE id = ?", [userRecord.bio, userRecord.role, userRecord.id]);

    let response = { message: 'Profile updated', user: { id: userRecord.id, username: userRecord.username, role: userRecord.role, bio: userRecord.bio } };
    if (userRecord.role === 'admin') {
        response.flag = 'SPDSK-{mass_assign_admin_escalation}';
    }
    res.json(response);
});

app.get('/api/users/me', authMiddleware, async (req, res) => {
    const user = await db.get("SELECT id, username, role, bio FROM users WHERE id = ?", [req.user.id]);
    res.json(user);
});

// Paste Routes
app.post('/api/pastes', authMiddleware, async (req, res) => {
    const { content, is_private } = req.body;
    const id = nanoid(8);
    await db.run("INSERT INTO pastes (id, content, is_private, owner_id) VALUES (?, ?, ?, ?)", 
        [id, content, is_private ? 1 : 0, req.user.id]);
    res.status(201).json({ id });
});

app.get('/api/pastes', authMiddleware, async (req, res) => {
    const pastes = await db.all("SELECT * FROM pastes WHERE owner_id = ? OR is_private = 0", [req.user.id]);
    res.json(pastes);
});

// Vuln 2: IDOR
app.get('/api/pastes/:id', authMiddleware, async (req, res) => {
    const paste = await db.get("SELECT * FROM pastes WHERE id = ?", [req.params.id]);
    if (!paste) return res.status(404).json({ error: 'Paste not found' });
    
    // The Bug: No ownership check for private pastes
    res.json(paste);
});

// Admin Routes
// Vuln 4: SSRF via Parameter Pollution
app.get('/api/admin/import', authMiddleware, adminMiddleware, async (req, res) => {
    let url = req.query.url;
    
    if (Array.isArray(url)) {
        // The Bug: Only checks the first element
        if (url[0].includes('127.0.0.1')) {
            return res.status(400).json({ error: 'SSRF detected' });
        }
        url = url[1]; 
    } else {
        if (typeof url === 'string' && url.includes('127.0.0.1')) {
            return res.status(400).json({ error: 'SSRF detected' });
        }
    }

    if (!url) return res.status(400).json({ error: 'URL required' });

    try {
        const response = await axios.get(url);
        res.json({ content: response.data });
    } catch (err) {
        res.status(500).json({ error: 'Failed to import', details: err.message });
    }
});

app.get('/internal/health', (req, res) => {
    // In Docker, localhost is 127.0.0.1 or ::1
    const remote = req.socket.remoteAddress;
    if (remote === '::ffff:127.0.0.1' || remote === '127.0.0.1' || remote === '::1') {
        res.json({ status: 'OK', flag: 'SPDSK-{ssrf_internal_bypass_441}' });
    } else {
        res.status(403).json({ error: 'Internal only' });
    }
});

// Vuln 5: Node.js RCE
app.post('/api/admin/render', authMiddleware, adminMiddleware, (req, res) => {
    const { theme } = req.body;
    if (!theme) return res.status(400).json({ error: 'Theme required' });

    try {
        const decodedTheme = Buffer.from(theme, 'base64').toString();
        // The Bug: Insecure use of eval()
        const result = eval(decodedTheme);
        res.json({ result: typeof result === 'string' ? result : JSON.stringify(result) });
    } catch (err) {
        res.status(500).json({ error: 'Render error', details: err.message });
    }
});

// --- ALTERNATIVE PATHS ---

// Path A: Information Leak (Debug Config)
app.get('/api/debug/config', (req, res) => {
    // The Bug: Leaks environment variables if a specific header is present
    if (req.headers['x-spider-debug'] === '1') {
        res.json({ 
            env: process.env,
            db_path: DB_PATH,
            note: "Debug mode active. JWT Secret is hardcoded for v2.4.1 stability."
        });
    } else {
        res.status(403).json({ error: 'Debug mode disabled' });
    }
});

// Path B: Path Traversal
app.get('/api/files/download', authMiddleware, (req, res) => {
    const { filename } = req.query;
    if (!filename) return res.status(400).json({ error: 'Filename required' });

    // The Bug: No sanitization of path
    const filePath = path.join(__dirname, 'data', filename);
    try {
        if (fs.existsSync(filePath)) {
            const content = fs.readFileSync(filePath, 'utf8');
            res.send(content);
        } else {
            res.status(404).json({ error: 'File not found' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Error reading file', details: err.message });
    }
});

// Path C: Command Injection
app.get('/api/pastes/:id/stats', authMiddleware, async (req, res) => {
    const paste = await db.get("SELECT * FROM pastes WHERE id = ?", [req.params.id]);
    if (!paste) return res.status(404).json({ error: 'Paste not found' });

    const format = req.query.format || 'short';
    
    try {
        // The Bug: Insecure string concatenation in execSync
        // Usage: /api/pastes/abc/stats?format=;cat /tmp/.app_secrets
        const output = execSync(`echo Stats for ${req.params.id} in ${format} format`);
        res.json({ stats: output.toString() });
    } catch (err) {
        res.status(500).json({ error: 'Stats failed', details: err.message });
    }
});

// Serve Frontend
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
    ready.then(() => {
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`SpiderBin Enterprise v2.4.1 running on port ${PORT}`);
        });
    }).catch((err) => {
        console.error('SpiderBin failed to initialize:', err);
        process.exit(1);
    });
}

module.exports = app;
module.exports.ready = ready;
module.exports.closeDatabase = async () => {
    if (db) {
        await db.close();
        db = null;
    }
};
