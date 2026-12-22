const ApiError = require("../utils/ApiError");

const validate = (schema) => (req, _res, next) => {
  const target = {
    body: req.body ?? {},
    params: req.params ?? {},
    query: req.query ?? {},
  };

  const result = schema.safeParse(target);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join(".") || issue.path.join("."),
      message: issue.message,
    }));

    return next(new ApiError(400, "Validation failed", errors));
  }

  if (result.data.body !== undefined) req.body = result.data.body;
  if (result.data.params !== undefined) req.params = result.data.params;
  if (result.data.query !== undefined) {
    Object.defineProperty(req, "query", {
      value: result.data.query,
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }

  next();
};

module.exports = validate;
