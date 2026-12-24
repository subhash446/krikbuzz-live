export function errorHandler(err, req, res, _next) {
  // Handle malformed JSON bodies cleanly.
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  // Handle MongoDB duplicate key errors.
  if (err?.code === 11000) {
    return res.status(409).json({
      error: 'A record with those details already exists.',
    });
  }

  const statusCode = Number(err?.statusCode) || 500;
  const message =
    statusCode >= 500
      ? 'Something went wrong on the server. Please try again.'
      : err.message;

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[error]', err);
  }

  return res.status(statusCode).json({ error: message });
}
