import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listStaff = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  return sendSuccess(res, { message: 'Staff accounts fetched.', data: { users } });
});

export const createStaff = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.validated.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
    isActive: true,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Staff account created successfully.',
    data: { user },
  });
});

export const updateStaff = asyncHandler(async (req, res) => {
  const { userId } = req.validated.params;
  const updates = req.validated.body;

  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  // Prevent an admin from accidentally locking themselves out
  if (String(user._id) === String(req.user._id) && updates.isActive === false) {
    throw new ApiError(409, 'You cannot deactivate your own account.');
  }
  if (String(user._id) === String(req.user._id) && updates.role === 'STAFF') {
    throw new ApiError(409, 'You cannot demote your own account.');
  }

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.role !== undefined) user.role = updates.role;
  if (updates.isActive !== undefined) user.isActive = updates.isActive;
  if (updates.password !== undefined) {
    user.passwordHash = await bcrypt.hash(updates.password, 12);
  }

  await user.save();
  return sendSuccess(res, {
    message: 'Staff account updated.',
    data: { user: user.toJSON() },
  });
});
