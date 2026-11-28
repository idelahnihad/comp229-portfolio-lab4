import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function createToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

function authResponse(res, user, statusCode = 200) {
  const token = createToken(user);
  res.status(statusCode).json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
}

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError('An account with that email already exists.', 409);

  // Public registration always creates a read-only user; admin is seeded separately.
  const user = await User.create({ name, email, password, role: 'user' });
  authResponse(res, user, 201);
});

export const signin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }
  authResponse(res, user);
});

export const signout = asyncHandler(async (_req, res) => {
  // JWTs are stateless; the client discards its token on signout.
  res.json({ success: true, message: 'Signed out successfully.' });
});
