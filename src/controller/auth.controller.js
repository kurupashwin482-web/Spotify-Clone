const userModel = require('../models/user.model');
const sessionModel = require('../models/session.model');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const ACCESS_TOKEN_LIFETIME = '15m';
const REFRESH_TOKEN_LIFETIME = '7d';
const SESSION_LIFETIME = 7 * 24 * 60 * 60 * 1000;

const isProduction = process.env.NODE_ENV === 'production';

const accessCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: 15 * 60 * 1000
};

const refreshCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/api/auth',
    maxAge: SESSION_LIFETIME
};

function hashRefreshToken(token) {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
}

function generateAccessToken(user) {
    return jwt.sign(
        {
            sub: user._id.toString()
        },
        process.env.JWT_SECRET,
        {
            expiresIn: ACCESS_TOKEN_LIFETIME
        }
    );
}

async function createSession(user) {

    const session = new sessionModel({
        user: user._id,
        refreshTokenHash: 'pending',
        expiresAt: new Date(Date.now() + SESSION_LIFETIME)
    });

    const refreshToken = jwt.sign(
        {
            sub: user._id.toString(),
            sid: session._id.toString()
        },
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn: REFRESH_TOKEN_LIFETIME
        }
    );

    session.refreshTokenHash = hashRefreshToken(refreshToken);

    await session.save();

    return refreshToken;
}

function setAuthCookies(res, user, refreshToken, refreshMaxAge = SESSION_LIFETIME) {

    const accessToken = generateAccessToken(user);

    res.cookie('accessToken', accessToken, accessCookieOptions);

    res.cookie('refreshToken', refreshToken, {
        ...refreshCookieOptions,
        maxAge: refreshMaxAge
    });
}


// HASH REFRESH TOKEN


async function registerUser(req, res) {

    try {

        const { username, email, password, role = 'user' } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'Username, email or password is missing'
            });
        }

        if (!['user', 'artist'].includes(role)) {
            return res.status(400).json({
                message: 'Invalid account role'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters'
            });
        }

        const existingUser = await userModel.findOne({
            $or: [
                { username: username.trim() },
                { email: email.trim().toLowerCase() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Username or email already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await userModel.create({
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role
        });

        const refreshToken = await createSession(user);

        setAuthCookies(res, user, refreshToken);

        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        console.error('Signup error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Username or email already exists'
            });
        }

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}


async function loginUser(req, res) {

    try {

        const { username, email, password } = req.body;

        if ((!username && !email) || !password) {
            return res.status(400).json({
                message: 'Please provide login credentials'
            });
        }

        const conditions = [];

        if (username) {
            conditions.push({ username: username.trim() });
        }

        if (email) {
            conditions.push({ email: email.trim().toLowerCase() });
        }

        const user = await userModel.findOne({
            $or: conditions
        }).select('+password');

        if (!user) {
            return res.status(401).json({
                message: 'Invalid credentials'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid credentials'
            });
        }

        const refreshToken = await createSession(user);

        setAuthCookies(res, user, refreshToken);

        return res.status(200).json({
            message: 'User logged in successfully',
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        console.error('Login error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

async function refreshToken(req, res) {

    try {

        // 1. Get refresh token from cookie
        const oldRefreshToken = req.cookies?.refreshToken;

        if (!oldRefreshToken) {
            return res.status(401).json({
                message: 'Refresh token missing'
            });
        }

        // 2. Verify refresh token signature and expiration
        const decoded = jwt.verify(
            oldRefreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        // 3. Hash the received refresh token
        const oldTokenHash = hashRefreshToken(oldRefreshToken);

        // 4. Find the corresponding user
        const user = await userModel.findById(decoded.sub);

        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        // 5. Generate a new refresh token for the same session
        const newRefreshToken = jwt.sign(
            {
                sub: user._id.toString(),
                sid: decoded.sid
            },
            process.env.JWT_REFRESH_SECRET,
            {
                expiresIn: REFRESH_TOKEN_LIFETIME
            }
        );

        // 6. Atomically replace the old refresh-token hash
        // This prevents the same old token from being reused.
        const session = await sessionModel.findOneAndUpdate(
            {
                _id: decoded.sid,
                user: user._id,
                refreshTokenHash: oldTokenHash,
                revokedAt: null,
                expiresAt: { $gt: new Date() }
            },
            {
                $set: {
                    refreshTokenHash: hashRefreshToken(newRefreshToken)
                }
            },
            {
                new: true
            }
        );

        if (!session) {
            return res.status(401).json({
                message: 'Refresh session is invalid or expired'
            });
        }

        // 7. Calculate remaining session lifetime
        const remainingTime = session.expiresAt.getTime() - Date.now();

        // 8. Issue new access token and rotated refresh cookie
        setAuthCookies(res, user, newRefreshToken, remainingTime);

        return res.status(200).json({
            message: 'Tokens refreshed successfully'
        });

    } catch (error) {

        console.error('Refresh error:', error);

        return res.status(401).json({
            message: 'Invalid or expired refresh token'
        });
    }
}

async function logoutUser(req, res) {

    res.clearCookie('accessToken', {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        path: '/'
    });

    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        path: '/api/auth'
    });

    return res.status(200).json({
        message: 'User logged out successfully'
    });
}


module.exports = {
    registerUser,
    loginUser,
    refreshToken,
    logoutUser
};