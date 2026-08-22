'use strict';

/**
 * 404 handler — catches requests to undefined routes.
 */
function notFound(req, res, _next) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} does not exist.`,
    },
  });
}

/**
 * Global error handler.
 * Receives errors thrown anywhere in the middleware chain.
 * Never exposes stack traces or raw third-party error messages to the client.
 */
function errorHandler(err, req, res, _next) {
  // Log full error server-side for debugging
  console.error('[NEXORA][ERROR]', err.message || err);

  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message =
    err.clientMessage ||
    'An unexpected error occurred. Please try again later.';

  res.status(status).json({
    success: false,
    error: { code, message },
  });
}

/**
 * Utility: create a structured application error.
 *
 * @param {string} code        - Machine-readable error code (e.g. 'INVALID_REQUEST')
 * @param {string} message     - Human-readable message returned to the client
 * @param {number} [status=400] - HTTP status code
 */
function createError(code, message, status = 400) {
  const err = new Error(message);
  err.code = code;
  err.clientMessage = message;
  err.status = status;
  return err;
}

module.exports = { notFound, errorHandler, createError };
