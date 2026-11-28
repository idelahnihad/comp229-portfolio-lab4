export function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Server error';

  if (error.code === 11000) {
    statusCode = 409;
    message = 'An account with that email already exists.';
  } else if (error.name === 'ValidationError') {
    statusCode = 422;
    message = Object.values(error.errors).map((item) => item.message).join(' ');
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'The supplied record ID is invalid.';
  }

  if (statusCode >= 500) console.error(error);
  res.status(statusCode).json({ success: false, message });
}
