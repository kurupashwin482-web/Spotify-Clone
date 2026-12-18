
function authArtist(req, res, next) {

    if (!req.user) {
        return res.status(401).json({
            message: 'Please login first'
        });
    }

    if (req.user.role !== 'artist') {
        return res.status(403).json({
            message: 'Only artists can perform this operation'
        });
    }

    next();
}

module.exports = authArtist;
