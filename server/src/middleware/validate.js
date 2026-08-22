import { ApiError } from './error.js';

/**
 * Validates that required fields exist on req.body / req.query / req.headers
 * and are non-empty strings (or pass a custom predicate).
 */
export function validate({ body = {}, query = {}, auth = false } = {}) {
  return (req, res, next) => {
    const sources = {
      body: [req.body, body],
      query: [req.query, query],
    };
    for (const [name, [actual, spec]] of Object.entries(sources)) {
      if (!spec) continue;
      for (const [key, { required, type = 'string', min, max, pattern, message } = {}] of Object.entries(spec)) {
        const value = actual?.[key];
        if (required && (value === undefined || value === null || value === '')) {
          throw new ApiError(400, message || `${name}.${key} is required.`);
        }
        if (value === undefined) continue;
        if (type === 'number' && typeof value !== 'number') {
          throw new ApiError(400, `${name}.${key} must be a number.`);
        }
        if (type === 'boolean' && typeof value !== 'boolean') {
          throw new ApiError(400, `${name}.${key} must be a boolean.`);
        }
        if (type === 'string' && typeof value !== 'string') {
          throw new ApiError(400, `${name}.${key} must be a string.`);
        }
        if (type === 'string' && pattern && !new RegExp(pattern).test(value)) {
          throw new ApiError(400, message || `${name}.${key} is invalid.`);
        }
        if (min !== undefined && (typeof value === 'string' ? value.length : value) < min) {
          throw new ApiError(400, message || `${name}.${key} is too short.`);
        }
        if (max !== undefined && (typeof value === 'string' ? value.length : value) > max) {
          throw new ApiError(400, message || `${name}.${key} is too long.`);
        }
      }
    }
    next();
  };
}

export { ApiError };