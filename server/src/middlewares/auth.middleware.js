const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { verifyAccessToken } = require("../utils/generateToken");
const User = require("../modules/users/users.model");

const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required. Missing Bearer token.");
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new ApiError(401, "Authentication required. Empty token.");
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Access token expired"
        : "Invalid access token";
    throw new ApiError(401, message);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, "User associated with this token no longer exists");
  }

  req.user = user;
  next();
});

module.exports = authenticate;
