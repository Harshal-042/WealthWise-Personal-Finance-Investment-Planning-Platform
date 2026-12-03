import bcrypt from 'bcryptjs';
import { Response } from 'express';
import { User } from '../models/User.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { ApiError, asyncHandler } from '../middleware/errorHandler.ts';
import { updateProfileAccountSchema } from '../validators/schemas.ts';

export const getUserProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await User.findById(req.user!.id).select('name email role createdAt').lean();
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  res.json({
    success: true,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
});

export const updateUserProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const parsed = updateProfileAccountSchema.parse(req.body);
  const user = await User.findById(req.user!.id).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.name = parsed.name;

  if (parsed.newPassword) {
    if (!parsed.currentPassword) {
      throw new ApiError(400, 'Current password is required to set a new password.');
    }
    const matches = await bcrypt.compare(parsed.currentPassword, user.passwordHash);
    if (!matches) {
      throw new ApiError(401, 'Current password is incorrect.');
    }
    user.passwordHash = await bcrypt.hash(parsed.newPassword, 12);
  }

  await user.save();

  res.json({
    success: true,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});
