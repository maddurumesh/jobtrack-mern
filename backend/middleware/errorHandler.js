const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error("API Error:", err.message);

  // Invalid JSON request body
  if (
    err.type === "entity.parse.failed" ||
    (err instanceof SyntaxError && err.status === 400)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
    });
  }

  // Request body is too large
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large",
    });
  }

  // Mongoose validation errors
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map(
      (item) => item.message
    );

    return res.status(400).json({
      success: false,
      message: "Database validation failed",
      errors,
    });
  }

  // Invalid MongoDB ID or data type
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid data identifier or value",
    });
  }

  // Duplicate database records
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists",
    });
  }

  // Unexpected server errors
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export default errorHandler;
