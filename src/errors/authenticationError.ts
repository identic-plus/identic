class AuthenticationError extends Error {
  status: number;

  constructor(message?: string, status?: number) {
    super();
    // Error.captureStackTrace(this, arguments.callee);
    Error.captureStackTrace(this, this.constructor);
    this.name = "AuthenticationError";
    if (message) {
      this.message = message;
    }
    this.status = status || 401;
  }
}

export default AuthenticationError;
export { AuthenticationError };
