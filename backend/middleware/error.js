function errorHandler(error, req, res, next) {
  console.error("Error:", error.message);

  // Invalid JSON format
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON format"
    });
  }

  // Mongoose validation errors
  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: error.message
    });
  }

  // Invalid MongoDB ID or data format
  if (error.name === "CastError") {
    return res.status(400).json({
      message: "Invalid data format"
    });
  }

  // Database connection errors
  if (
    error.name === "MongooseServerSelectionError" ||
    error.name === "MongoNetworkError" ||
    error.name === "MongoNetworkTimeoutError"
  ) {
    return res.status(500).json({
      message: "Database connection error"
    });
  }

  // Unexpected server errors
  res.status(500).json({
    message: "Internal server error"
  });
}

module.exports = errorHandler;
