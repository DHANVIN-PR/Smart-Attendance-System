/**
 * Global Express error handler.
 * Must be registered LAST with app.use(errorMiddleware).
 */
const errorMiddleware = (err, req, res, next) => {
  console.error('[ErrorMiddleware]', err.stack || err.message);

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'An unexpected server error occurred.';

  return res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorMiddleware;
