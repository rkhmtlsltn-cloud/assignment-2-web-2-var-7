function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
    return res.status(400).json({
      error: { status: 400, message: 'Invalid JSON in request body' }
    });
  }

  console.error(`[${req.id}]`, err);
  return res.status(500).json({
    error: { status: 500, message: 'Internal server error', requestId: req.id }
  });
}

module.exports = errorHandler;
