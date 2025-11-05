/**
 * Async Handler Wrapper
 * Wraps async controller functions to handle promises and pass errors to error middleware
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default asyncHandler;
