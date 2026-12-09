// Wrap an async handler so a rejected promise reaches the error middleware.
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export default ah;
