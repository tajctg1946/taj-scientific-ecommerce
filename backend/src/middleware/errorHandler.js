import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let details = err.details;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded image exceeds the maximum allowed size of 5 MB.';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'You can upload up to 8 images at once.';
    } else {
      message = err.message;
    }
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid identifier format for field "${err.path}".`;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    details = Object.values(err.errors).map((e) => ({
      path: e.path,
      message: e.message,
    }));
    message = details[0]?.message || 'Database validation failed.';
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateKey = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `A record with this ${duplicateKey} already exists.`;
  }

  if (statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && env.isProduction && !err.isOperational ? 'Internal server error.' : message,
    ...(details ? { details } : {}),
  });
}
