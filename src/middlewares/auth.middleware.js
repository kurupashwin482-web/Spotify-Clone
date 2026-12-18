
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');

async function authMiddleware(req, res, next) {

    try {

        // 1. Get access token from cookies
        const token = req.cookies.accessToken;

        if (!token) {
            return res.status(401).json({
                message: 'Please login first'
            });
        }

        // 2. Verify the access token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // 3. Find the user using the ID stored in JWT
        const user = await userModel.findById(decoded.sub);

        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        // 4. Attach user information to request
        req.user = user;

        // 5. Continue to the next middleware or route
        next();

    } catch (error) {

        console.log('Authentication error:', error);

        return res.status(401).json({
            message: 'Invalid or expired access token'
        });
    }
}

module.exports = authMiddleware;
