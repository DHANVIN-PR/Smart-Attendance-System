/**
 * Role-based access control middleware factory.
 * Usage: router.get('/path', requireRole('admin', 'teacher'), handler)
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    if (allowedRoles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: `Access denied. This endpoint requires one of: ${allowedRoles.join(', ')}.`
    });
  };
};

module.exports = { requireRole };
