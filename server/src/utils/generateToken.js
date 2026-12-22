const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const env = require("../config/env");

const assertSecret = (secret, name) => {
  if (!secret) {
    throw new Error(`${name} is not defined in environment variables.`);
  }
};

const parseDurationToMs = (duration) => {
  if (typeof duration === "number") return duration * 1000;
  const match = /^(\d+)([smhd])$/.exec(String(duration).trim());
  if (!match) return 7 * 24 * 60 * 60 * 1000;

  const value = Number(match[1]);
  const unitMs = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * unitMs[match[2]];
};

const generateAccessToken = (payload) => {
  assertSecret(env.jwt.accessSecret, "JWT_ACCESS_SECRET");
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
};

const generateRefreshToken = (payload) => {
  assertSecret(env.jwt.refreshSecret, "JWT_REFRESH_SECRET");
  return jwt.sign(
    { ...payload, jti: crypto.randomUUID() },
    env.jwt.refreshSecret,
    {
      expiresIn: env.jwt.refreshExpiresIn,
    }
  );
};

const verifyAccessToken = (token) => {
  assertSecret(env.jwt.accessSecret, "JWT_ACCESS_SECRET");
  return jwt.verify(token, env.jwt.accessSecret);
};

const verifyRefreshToken = (token) => {
  assertSecret(env.jwt.refreshSecret, "JWT_REFRESH_SECRET");
  return jwt.verify(token, env.jwt.refreshSecret);
};

const hashToken = (value) => {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
};

const safeEqualHash = (hashA, hashB) => {
  const bufA = Buffer.from(String(hashA), "hex");
  const bufB = Buffer.from(String(hashB), "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const generateOtpCode = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const REFRESH_COOKIE_NAME = "refreshToken";

const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure || env.nodeEnv === "production",
  sameSite: "lax",
  path: "/",
  maxAge: parseDurationToMs(env.jwt.refreshExpiresIn),
});

const getClearRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure || env.nodeEnv === "production",
  sameSite: "lax",
  path: "/",
});

module.exports = {
  REFRESH_COOKIE_NAME,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  safeEqualHash,
  generateOtpCode,
  parseDurationToMs,
  getRefreshCookieOptions,
  getClearRefreshCookieOptions,
};
