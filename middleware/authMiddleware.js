export const isAdmin = (req, res, next) => {
    // req.user comes from the verifyToken middleware we just ran
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({ message: "Restricted: Admin access required" });
    }
};