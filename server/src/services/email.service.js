const nodemailer = require("nodemailer");
const env = require("../config/env");

const isSmtpConfigured = () => {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
};

const createTransporter = () => {
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
};

const sendEmail = async ({ to, subject, text, html }) => {
  if (!isSmtpConfigured()) {
    if (env.nodeEnv === "production") {
      throw new Error("SMTP credentials are not configured in production.");
    }

    console.log("\n--- [DEV EMAIL PREVIEW] ---");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:\n${text}`);
    console.log("---------------------------\n");
    return { preview: true };
  }

  const transporter = createTransporter();

  return transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html,
  });
};

const sendOtpEmail = async ({ to, name, otp, purpose }) => {
  const isVerify = purpose === "verify_email";
  const subject = isVerify ? "Verify your email address" : "Reset your password";
  const actionLabel = isVerify ? "verify your email address" : "reset your password";
  const safeName = name || "there";
  const text = `Hi ${safeName},\n\nYour 6-digit OTP code to ${actionLabel} is: ${otp}\n\nThis code expires in ${env.otpExpiresMinutes} minutes.\nIf you did not request this, you can safely ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
      <h2>${subject}</h2>
      <p>Hi ${safeName},</p>
      <p>Use the following 6-digit OTP code to ${actionLabel}:</p>
      <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px; margin: 16px 0;">${otp}</p>
      <p>This code expires in <strong>${env.otpExpiresMinutes} minutes</strong>.</p>
      <p>If you did not request this, you can safely ignore this email.</p>
    </div>
  `;

  return sendEmail({ to, subject, text, html });
};

module.exports = {
  sendEmail,
  sendOtpEmail,
  isSmtpConfigured,
};
