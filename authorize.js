function authorize(...allowedRoles) {
    return function(req, res, next) {

        if (!req.isAuthenticated()) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied. Insufficient permissions"
            });
        }

        next();
    };
}

module.exports = authorize;
