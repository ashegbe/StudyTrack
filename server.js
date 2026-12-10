require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('node:path');

const { pool, initialize } = require('./database/db');

const PgStore = require('connect-pg-simple')(session);

function createApp({
    store,
    secret = process.env.SESSION_SECRET,
    production = process.env.NODE_ENV === 'production'
} = {}) {
    if (!secret) {
        throw Error('SESSION_SECRET is required');
    }

    const app = express();

    app.disable('x-powered-by');

    if (production) {
        app.set('trust proxy', 1);
    }

    app.use(express.json({ limit: '16kb' }));

    app.use('/api', (req, res, next) => {
        res.set('Cache-Control', 'no-store');

        if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
            if (req.get('sec-fetch-site') === 'cross-site') {
                return res.status(403).json({
                    error: 'Cross-site requests are not allowed.'
                });
            }

            if (!req.is('application/json')) {
                return res.status(415).json({
                    error: 'JSON content type required.'
                });
            }
        }

        next();
    });

    app.use(
        session({
            name: 'studytrack.sid',

            store: store || new PgStore({
                pool,
                createTableIfMissing: true,
                pruneSessionInterval: production ? 900 : false
            }),

            secret,
            resave: false,
            saveUninitialized: false,

            cookie: {
                httpOnly: true,
                sameSite: 'lax',
                secure: production,
                maxAge: 86400000
            }
        })
    );

    app.use('/api/auth', require('./routes/authRoutes'));
    app.use('/api/tasks', require('./routes/taskRoutes'));
    app.use('/api/quote', require('./routes/quoteRoutes'));

    app.get('/api/health', (req, res) => {
        res.json({ status: 'ok' });
    });

    app.use('/api', (req, res) => {
        res.status(404).json({
            error: 'Endpoint not found.'
        });
    });

    app.use(express.static(path.join(__dirname, 'public')));

    app.use((err, req, res, next) => {
        if (res.headersSent) {
            return next(err);
        }

        if (err.status === 400 || err.status === 413) {
            return res.status(err.status).json({
                error: 'Invalid or oversized request.'
            });
        }

        console.error(err.message);

        res.status(500).json({
            error: 'Unexpected server error.'
        });
    });

    return app;
}

async function start() {
    if (!process.env.DATABASE_URL) {
        throw Error('DATABASE_URL is required');
    }

    if (!process.env.SESSION_SECRET) {
        throw Error('SESSION_SECRET is required');
    }

    await initialize();

    createApp().listen(
        process.env.PORT || 3000,
        '0.0.0.0',
        () => console.log('StudyTrack is running')
    );
}

if (require.main === module) {
    start().catch(err => {
        console.error(err.message);
        process.exit(1);
    });
}

module.exports = { createApp, start };