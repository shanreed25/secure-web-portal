

/*
express 5 catches rejected promises from async handlers and passes the error 
here, so the routes no longer need their own try/catch blocks
express know this is error-handling middleware because it takes four arguments
(err, req, res, next) instead of three
placing app.use(errorHandler), in server.js after the routes, so that errors 
are sent here when 
  - express.json() cannot parse the request body
  - a route handler throws, or the await rejects
  - middleware calls next(err), like authMiddleware does when JWT_SECRET is missing
*/
export default function errorHandler(err, req, res, next) {
  console.error(err);

  // express.json() could not parse the body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }

  // schema rule failed
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((fieldError) => fieldError.message);
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  // could not convert a value to the type the schema expects
    if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }

  // 11000 is MongoDB's duplicate key error
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Username or email already in use' });
  }

  // anything else is a problem on the server
  res.status(500).json({ message: 'Something went wrong, please try again later' });
}
