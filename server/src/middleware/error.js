/** A thrown error with an HTTP status code. */
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** JSON 404 catch-all. */
export function notFound(req, res, next) {
  res.status(404).json({ ok: false, message: 'Route not found.' });
}

/** Central error handler. Avoids leaking internals to clients. */
export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ ok: false, message: err.message, details: err.details });
  }
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large.' : `Upload failed: ${err.code}`;
    return res.status(400).json({ ok: false, message });
  }
  console.error('[error]', err);
  return res.status(500).json({ ok: false, message: 'Something went wrong on our side.' });
}