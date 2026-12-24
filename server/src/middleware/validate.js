import { ApiError } from '../utils/ApiError.js';

/**
 * Zod validation middleware compatible with Express 5 (never reassigns req.query).
 * Stores parsed results on req.validated.{body,params,query}.
 */
export function validate({ body, params, query } = {}) {
  return (req, _res, next) => {
    req.validated = req.validated || {};
    const errors = [];

    const check = (schema, value, targetKey) => {
      if (!schema) return;
      const result = schema.safeParse(value);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.length ? issue.path.join('.') : targetKey,
            message: issue.message,
          });
        }
      } else {
        req.validated[targetKey] = result.data;
      }
    };

    check(params, req.params, 'params');
    check(query, req.query, 'query');
    check(body, req.body, 'body');

    if (errors.length > 0) {
      return next(new ApiError(400, errors[0].message || 'Validation failed', errors));
    }

    return next();
  };
}
