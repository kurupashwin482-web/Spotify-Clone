const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes');
const playlistRoutes = require('./routes/playlist.routes');
const musicRoutes = require('./routes/music.routes');
const albumRoutes = require('./routes/album.routes');

const app = express();

app.set('trust proxy', 1);

function getAllowedOrigins() {
    const raw = process.env.FRONTEND_URL;
    if (!raw) {
        return process.env.NODE_ENV === 'production'
            ? []
            : ['http://localhost:5173'];
    }

    return raw
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
        .map((entry) => {
            try {
                return new URL(entry).origin;
            } catch {
                return entry.replace(/\/+$/, '');
            }
        });
}

const allowedOrigins = getAllowedOrigins();

app.use(
    cors({
        origin(origin, callback) {
            if (!origin) {
                return callback(null, true);
            }
            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error(`Origin ${origin} not allowed by CORS`));
        },
        credentials: true
    })
);

app.use(express.json());
app.use(cookieParser());

function healthHandler(req, res) {
    const dbConnected = mongoose.connection.readyState === 1;
    return res.status(200).json({
        status: 'ok',
        service: 'spotify-clone-backend',
        database: dbConnected ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
}

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

app.use('/api/auth', authRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/albums', albumRoutes);

module.exports = app;
