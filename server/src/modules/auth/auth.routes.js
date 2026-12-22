const express = require("express");
const validate = require("../../middlewares/validate.middleware");
const authenticate = require("../../middlewares/auth.middleware");
const authController = require("./auth.controller");
const {
  registerSchema,
  verifyEmailSchema,
  resendVerificationOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require("./auth.validation");

const router = express.Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/verify-email", validate(verifyEmailSchema), authController.verifyEmail);
router.post(
  "/resend-verification-otp",
  validate(resendVerificationOtpSchema),
  authController.resendVerificationOtp
);
router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh-token", authController.refreshToken);
router.post("/logout", authController.logout);
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  authController.forgotPassword
);
router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  authController.resetPassword
);
router.get("/me", authenticate, authController.me);

module.exports = router;
