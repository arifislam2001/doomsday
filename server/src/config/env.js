const dotenv = require("dotenv");

dotenv.config();

const parseAllowedOrigins = (value) => {
  if (!value) return ["http://localhost:3000"];
  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "",
  allowedOrigins: parseAllowedOrigins(process.env.CLIENT_URL),
  baseUrl: process.env.BASE_URL || "/api/v1",
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || "",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "",
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },
  otpExpiresMinutes: Number(process.env.OTP_EXPIRES_MINUTES) || 10,
  cookieSecure: process.env.COOKIE_SECURE === "true",
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.EMAIL_FROM || "noreply@example.com",
  },
};

module.exports = env;
