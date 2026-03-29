const { error } = require('../utils/apiResponse');

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return error(res, 'Unauthorized', 401);
  if (!roles.includes(req.user.role)) {
    return error(res, 'You do not have permission to perform this action', 403);
  }
  next();
};

module.exports = { requireRole };