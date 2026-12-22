const { z } = require("zod");

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please provide a valid email address");

const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must be at most 128 characters long");

const otpField = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "OTP must be a 6-digit code");

const registerSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters long")
      .max(100, "Name must be at most 100 characters long"),
    email: emailField,
    password: passwordField,
  }),
});

const verifyEmailSchema = z.object({
  body: z.object({
    email: emailField,
    otp: otpField,
  }),
});

const resendVerificationOtpSchema = z.object({
  body: z.object({
    email: emailField,
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: emailField,
    password: z.string().min(1, "Password is required"),
  }),
});

const forgotPasswordSchema = z.object({
  body: z.object({
    email: emailField,
  }),
});

const resetPasswordSchema = z.object({
  body: z.object({
    email: emailField,
    otp: otpField,
    newPassword: passwordField,
  }),
});

module.exports = {
  registerSchema,
  verifyEmailSchema,
  resendVerificationOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
