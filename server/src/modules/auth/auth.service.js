const bcrypt = require("bcryptjs");
const env = require("../../config/env");
const ApiError = require("../../utils/ApiError");
const { sendOtpEmail } = require("../../services/email.service");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
  safeEqualHash,
  generateOtpCode,
  parseDurationToMs,
} = require("../../utils/generateToken");
const User = require("../users/users.model");
const { RefreshToken, OtpToken } = require("./auth.model");

const SALT_ROUNDS = 10;
const MAX_OTP_ATTEMPTS = 5;

const issueAndSendOtp = async (user, purpose) => {
  await OtpToken.updateMany(
    { user: user._id, purpose, consumedAt: null },
    { $set: { consumedAt: new Date() } }
  );

  const otp = generateOtpCode();
  const expiresAt = new Date(Date.now() + env.otpExpiresMinutes * 60 * 1000);

  await OtpToken.create({
    user: user._id,
    purpose,
    otpHash: hashToken(otp),
    expiresAt,
  });

  await sendOtpEmail({
    to: user.email,
    name: user.name,
    otp,
    purpose,
  });
};

const verifyOtpForUser = async (userId, purpose, otp) => {
  const otpDoc = await OtpToken.findOne({
    user: userId,
    purpose,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!otpDoc) {
    throw new ApiError(400, "Invalid or expired OTP code");
  }

  if (otpDoc.attempts >= MAX_OTP_ATTEMPTS) {
    otpDoc.consumedAt = new Date();
    await otpDoc.save();
    throw new ApiError(429, "Too many invalid OTP attempts. Please request a new code.");
  }

  const matches = safeEqualHash(otpDoc.otpHash, hashToken(otp));
  if (!matches) {
    otpDoc.attempts += 1;
    if (otpDoc.attempts >= MAX_OTP_ATTEMPTS) {
      otpDoc.consumedAt = new Date();
    }
    await otpDoc.save();
    throw new ApiError(400, "Invalid or expired OTP code");
  }

  otpDoc.consumedAt = new Date();
  await otpDoc.save();
};

const createTokenPair = async (user) => {
  const payload = {
    sub: user._id.toString(),
    role: user.role,
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  const expiresAt = new Date(Date.now() + parseDurationToMs(env.jwt.refreshExpiresIn));

  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt,
  });

  return { accessToken, refreshToken };
};

const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "customer",
    isEmailVerified: false,
  });

  await issueAndSendOtp(user, "verify_email");

  return user;
};

const verifyEmail = async ({ email, otp }) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, "Email is already verified");
  }

  await verifyOtpForUser(user._id, "verify_email", otp);

  user.isEmailVerified = true;
  await user.save();

  return user;
};

const resendVerificationOtp = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user) {
    return;
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, "Email is already verified");
  }

  await issueAndSendOtp(user, "verify_email");
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, "Please verify your email before logging in");
  }

  const { accessToken, refreshToken } = await createTokenPair(user);

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
  };
};

const refreshAccessToken = async (rawRefreshToken) => {
  if (!rawRefreshToken) {
    throw new ApiError(401, "Refresh token is missing");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch (_err) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const tokenHash = hashToken(rawRefreshToken);
  const storedToken = await RefreshToken.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!storedToken) {
    throw new ApiError(401, "Refresh token has been revoked or expired");
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, "User associated with this token no longer exists");
  }

  storedToken.revokedAt = new Date();
  await storedToken.save();

  const { accessToken, refreshToken } = await createTokenPair(user);

  return { accessToken, refreshToken };
};

const logoutUser = async (rawRefreshToken) => {
  if (!rawRefreshToken) return;

  await RefreshToken.updateOne(
    { tokenHash: hashToken(rawRefreshToken), revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user) {
    return;
  }

  await issueAndSendOtp(user, "reset_password");
};

const resetPassword = async ({ email, otp, newPassword }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new ApiError(400, "Invalid or expired OTP code");
  }

  await verifyOtpForUser(user._id, "reset_password", otp);

  user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await user.save();

  await RefreshToken.updateMany(
    { user: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
};

module.exports = {
  registerUser,
  verifyEmail,
  resendVerificationOtp,
  loginUser,
  refreshAccessToken,
  logoutUser,
  forgotPassword,
  resetPassword,
  getCurrentUser,
};
