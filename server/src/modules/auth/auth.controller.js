const ApiResponse = require("../../utils/ApiResponse");
const asyncHandler = require("../../utils/asyncHandler");
const {
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
  getClearRefreshCookieOptions,
} = require("../../utils/generateToken");
const authService = require("./auth.service");

const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);

  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { user },
        "Registration successful. Please verify your email using the 6-digit OTP sent to you."
      )
    );
});

const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmail(req.body);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user },
        "Email verified successfully. You can now log in."
      )
    );
});

const resendVerificationOtp = asyncHandler(async (req, res) => {
  await authService.resendVerificationOtp(req.body);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "If an unverified account exists for that email, a new verification OTP has been sent."
      )
    );
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());

  res
    .status(200)
    .json(new ApiResponse(200, { user, accessToken }, "Login successful"));
});

const refreshToken = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
  const { accessToken, refreshToken: newRefreshToken } =
    await authService.refreshAccessToken(rawToken);

  res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, getRefreshCookieOptions());

  res
    .status(200)
    .json(new ApiResponse(200, { accessToken }, "Access token refreshed"));
});

const logout = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await authService.logoutUser(rawToken);

  res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());

  res
    .status(200)
    .json(new ApiResponse(200, null, "Logged out successfully"));
});

const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "If an account exists for that email, a password reset OTP has been sent."
      )
    );
});

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);

  res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "Password reset successful. Please log in with your new password."
      )
    );
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);

  res
    .status(200)
    .json(new ApiResponse(200, { user }, "Current user fetched successfully"));
});

module.exports = {
  register,
  verifyEmail,
  resendVerificationOtp,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  me,
};
