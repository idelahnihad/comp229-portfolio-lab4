import { validationResult } from 'express-validator';

export function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(422).json({
    success: false,
    message: 'Please correct the highlighted fields.',
    errors: errors.array().map(({ path, msg }) => ({ field: path, message: msg })),
  });
}
