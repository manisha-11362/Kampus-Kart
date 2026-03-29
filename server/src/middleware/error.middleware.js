const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error(err.message || 'Unexpected error', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;