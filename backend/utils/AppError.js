class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Marks errors that are expected and handled

    // Captures the stack trace excluding this constructor call
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;