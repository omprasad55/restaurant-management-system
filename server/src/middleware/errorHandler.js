import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { sendError } from '../utils/response.js';

export function errorHandler(err, _req, res, _next) {
  // Operational ApiError
  if (err.isOperational) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors || [],
    });
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return sendError(res, {
      statusCode: 400,
      message: 'Malformed JSON request body.',
    });
  }

  // Request body too large
  if (err.type === 'entity.too.large') {
    return sendError(res, {
      statusCode: 413,
      message: 'Request payload is too large.',
    });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const key = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    return sendError(res, {
      statusCode: 409,
      message: `A record with that ${key} already exists.`,
      errors: [{ field: key, message: `Duplicate value for ${key}.` }],
    });
  }

  // Mongoose validation error
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, {
      statusCode: 400,
      message: errors[0]?.message || 'Database validation error.',
      errors,
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err instanceof mongoose.Error.CastError) {
    return sendError(res, {
      statusCode: 400,
      message: `Invalid identifier for ${err.path}.`,
    });
  }

  if (!env.isProduction) {
    console.error('[UNHANDLED ERROR]', err);
  } else {
    console.error('[UNHANDLED ERROR]', err?.name || 'Error', err?.message || 'Unknown error');
  }

  return sendError(res, {
    statusCode: 500,
    message: 'An unexpected server error occurred.',
  });
}
