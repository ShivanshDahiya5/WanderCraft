import { User } from '../models/User.js';
import { Destination } from '../models/Destination.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  generateJwtToken,
  generateResetToken,
  hashToken,
} from '../utils/generateToken.js';
import { env } from '../config/env.js';

const sendAuthResponse = (res, statusCode, user, message) => {
  const token = generateJwtToken(user);
  res.cookie('token', token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: user.toJSON(),
  });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'traveller', companyName } = req.body;

  if (role === 'admin') {
    throw new ApiError(403, 'Admin accounts cannot be self-registered.');
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: role === 'provider' ? 'provider' : 'traveller',
    profile: {
      companyName: role === 'provider' && companyName ? companyName : '',
    },
  });

  await user.populate('savedDestinations');

  sendAuthResponse(res, 201, user, 'Account registered successfully.');
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+passwordHash'
  );
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact admin.');
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  await user.populate('savedDestinations');

  sendAuthResponse(res, 200, user, 'Logged in successfully.');
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedDestinations');
  res.status(200).json({
    success: true,
    user,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() });

  if (!user) {
    return res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a reset link has been generated.',
    });
  }

  const { rawToken, hashedToken } = generateResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.CLIENT_URL}/reset-password/${rawToken}`;

  res.status(200).json({
    success: true,
    message: 'Password reset link generated (valid for 15 minutes).',
    ...(env.NODE_ENV !== 'production'
      ? {
          simulatedResetToken: rawToken,
          simulatedResetUrl: resetUrl,
        }
      : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashed = hashToken(token);
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Password reset token is invalid or has expired.');
  }

  user.passwordHash = await User.hashPassword(password);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  sendAuthResponse(res, 200, user, 'Password reset successfully.');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, profile } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (profile) {
    user.profile = {
      phone: profile.phone ?? user.profile?.phone ?? '',
      bio: profile.bio ?? user.profile?.bio ?? '',
      companyName: profile.companyName ?? user.profile?.companyName ?? '',
      preferences: {
        travelStyle:
          profile.preferences?.travelStyle ??
          user.profile?.preferences?.travelStyle ??
          'Mid-Range',
        interests: Array.isArray(profile.preferences?.interests)
          ? profile.preferences.interests
          : user.profile?.preferences?.interests ?? [],
        dietaryNotes:
          profile.preferences?.dietaryNotes ??
          user.profile?.preferences?.dietaryNotes ??
          '',
      },
      savedTravellers: Array.isArray(profile.savedTravellers)
        ? profile.savedTravellers
        : user.profile?.savedTravellers ?? [],
    };
  }

  await user.save();
  const updated = await User.findById(user._id).populate('savedDestinations');

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: updated,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

export const toggleSavedDestination = asyncHandler(async (req, res) => {
  const { destinationId } = req.params;
  const destination = await Destination.findById(destinationId);
  if (!destination) {
    throw new ApiError(404, 'Destination not found.');
  }

  const user = await User.findById(req.user._id);
  const exists = user.savedDestinations.some(
    (id) => (id.toString ? id.toString() : id) === destinationId
  );

  if (exists) {
    user.savedDestinations = user.savedDestinations.filter(
      (id) => (id.toString ? id.toString() : id) !== destinationId
    );
  } else {
    user.savedDestinations.push(destinationId);
  }

  await user.save();
  await user.populate('savedDestinations');

  res.status(200).json({
    success: true,
    saved: !exists,
    message: exists
      ? 'Destination removed from saved list.'
      : 'Destination saved to your wishlist.',
    savedDestinations: user.savedDestinations,
  });
});

export const getSavedDestinations = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedDestinations');
  res.status(200).json({
    success: true,
    data: user.savedDestinations || [],
  });
});
