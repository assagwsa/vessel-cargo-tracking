const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust proxy for production (required for secure cookies behind reverse proxy)
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Middleware
// Configure CORS for production
if (process.env.NODE_ENV === 'production') {
    app.use(cors({
        origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : false,
        credentials: true
    }));
} else {
    app.use(cors({ credentials: true }));
}

app.use(express.json());
app.use(express.static('public'));

// Session configuration with secure store
if (!process.env.SESSION_SECRET) {
    console.error('❌ SESSION_SECRET environment variable is required for production');
    if (process.env.NODE_ENV === 'production') {
        process.exit(1);
    }
}

app.use(session({
    store: new pgSession({
        pool: pool,
        tableName: 'user_sessions',
        createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    name: 'sessionId', // Don't use default session name
    cookie: { 
        secure: process.env.NODE_ENV === 'production', // Secure cookies in production
        httpOnly: true, // Prevent XSS attacks
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'strict' // CSRF protection
    }
}));

// Initialize database tables
async function initializeDatabase() {
    try {
        // Create users table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create cargo_entries table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS cargo_entries (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                vessel_name VARCHAR(255) NOT NULL,
                eta DATE,
                doc DATE,
                agent VARCHAR(255),
                importer_name VARCHAR(255) NOT NULL,
                bl_no VARCHAR(255) NOT NULL,
                bl_date DATE NOT NULL,
                pol VARCHAR(255) NOT NULL,
                no_pkgs INTEGER NOT NULL,
                gross_weight DECIMAL(10,3) NOT NULL,
                cha VARCHAR(255),
                remarks TEXT,
                added_by VARCHAR(255),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('✅ Database tables initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing database:', error);
    }
}

// Authentication middleware
function requireAuth(req, res, next) {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).json({ message: 'Authentication required' });
    }
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        // Check if user already exists
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE username = $1',
            [username]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({ message: 'Username already exists' });
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Create user
        const result = await pool.query(
            'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username',
            [username, passwordHash]
        );

        const user = result.rows[0];
        req.session.userId = user.id;
        req.session.username = user.username;

        res.json({ 
            message: 'User created successfully',
            user: { id: user.id, username: user.username }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        // Find user
        const result = await pool.query(
            'SELECT id, username, password_hash FROM users WHERE username = $1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({ message: 'Invalid username or password' });
        }

        const user = result.rows[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(400).json({ message: 'Invalid username or password' });
        }

        req.session.userId = user.id;
        req.session.username = user.username;

        res.json({ 
            message: 'Login successful',
            user: { id: user.id, username: user.username }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).json({ message: 'Could not log out' });
        }
        res.json({ message: 'Logged out successfully' });
    });
});

app.get('/api/auth/check', (req, res) => {
    if (req.session.userId) {
        res.json({ 
            authenticated: true,
            user: { 
                id: req.session.userId, 
                username: req.session.username 
            }
        });
    } else {
        res.status(401).json({ authenticated: false });
    }
});

// Cargo routes
app.get('/api/cargo', requireAuth, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                id,
                vessel_name as "vesselName",
                eta,
                doc,
                agent,
                importer_name as "importerName",
                bl_no as "blNo",
                bl_date as "blDate",
                pol,
                no_pkgs as "noPkgs",
                gross_weight as "grossWeight",
                cha,
                remarks,
                added_by as "addedBy",
                created_at as "createdAt",
                updated_at as "updatedAt"
            FROM cargo_entries 
            WHERE user_id = $1 
            ORDER BY eta ASC, vessel_name ASC, created_at ASC
        `, [req.session.userId]);

        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching cargo:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/api/cargo', requireAuth, async (req, res) => {
    try {
        const {
            vesselName, eta, doc, agent, importerName, blNo, blDate,
            pol, noPkgs, grossWeight, cha, remarks
        } = req.body;

        if (!vesselName || !importerName || !blNo || !blDate || !pol || noPkgs === undefined || grossWeight === undefined) {
            return res.status(400).json({ message: 'Required fields are missing' });
        }

        const result = await pool.query(`
            INSERT INTO cargo_entries (
                user_id, vessel_name, eta, doc, agent, importer_name, 
                bl_no, bl_date, pol, no_pkgs, gross_weight, cha, remarks, added_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            RETURNING 
                id,
                vessel_name as "vesselName",
                eta,
                doc,
                agent,
                importer_name as "importerName",
                bl_no as "blNo",
                bl_date as "blDate",
                pol,
                no_pkgs as "noPkgs",
                gross_weight as "grossWeight",
                cha,
                remarks,
                added_by as "addedBy",
                created_at as "createdAt"
        `, [
            req.session.userId, vesselName, eta || null, doc || null, agent,
            importerName, blNo, blDate, pol, noPkgs, grossWeight,
            cha, remarks, req.session.username
        ]);

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating cargo entry:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.put('/api/cargo/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const {
            vesselName, eta, doc, agent, importerName, blNo, blDate,
            pol, noPkgs, grossWeight, cha, remarks
        } = req.body;

        if (!vesselName || !importerName || !blNo || !blDate || !pol || noPkgs === undefined || grossWeight === undefined) {
            return res.status(400).json({ message: 'Required fields are missing' });
        }

        const result = await pool.query(`
            UPDATE cargo_entries SET
                vessel_name = $2, eta = $3, doc = $4, agent = $5, importer_name = $6,
                bl_no = $7, bl_date = $8, pol = $9, no_pkgs = $10, gross_weight = $11,
                cha = $12, remarks = $13, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 AND user_id = $14
            RETURNING 
                id,
                vessel_name as "vesselName",
                eta,
                doc,
                agent,
                importer_name as "importerName",
                bl_no as "blNo",
                bl_date as "blDate",
                pol,
                no_pkgs as "noPkgs",
                gross_weight as "grossWeight",
                cha,
                remarks,
                added_by as "addedBy",
                created_at as "createdAt",
                updated_at as "updatedAt"
        `, [
            id, vesselName, eta || null, doc || null, agent, importerName,
            blNo, blDate, pol, noPkgs, grossWeight, cha, remarks, req.session.userId
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Cargo entry not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating cargo entry:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.delete('/api/cargo/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM cargo_entries WHERE id = $1 AND user_id = $2 RETURNING id',
            [id, req.session.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Cargo entry not found' });
        }

        res.json({ message: 'Cargo entry deleted successfully' });
    } catch (error) {
        console.error('Error deleting cargo entry:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.delete('/api/cargo/clear', requireAuth, async (req, res) => {
    try {
        await pool.query('DELETE FROM cargo_entries WHERE user_id = $1', [req.session.userId]);
        res.json({ message: 'All cargo entries cleared successfully' });
    } catch (error) {
        console.error('Error clearing cargo entries:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Not found' });
});

// Start server
app.listen(PORT, '0.0.0.0', async () => {
    console.log(`🚀 Vessel Cargo Tracking Server running on port ${PORT}`);
    await initializeDatabase();
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down server...');
    await pool.end();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Shutting down server...');
    await pool.end();
    process.exit(0);
});