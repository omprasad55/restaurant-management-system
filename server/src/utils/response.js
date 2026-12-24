export function sendSuccess(res, { statusCode = 200, message = 'OK', data = null } = {}) {
  const payload = { success: true, message };
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
}

export function sendError(res, { statusCode = 500, message = 'Internal server error', errors = [] } = {}) {
  const payload = { success: false, message };
  if (Array.isArray(errors) && errors.length > 0) payload.errors = errors;
  return res.status(statusCode).json(payload);
}
