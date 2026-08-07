// Wrap an async route/middleware so rejected promises reach Express's error handler
// instead of crashing the process.
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
