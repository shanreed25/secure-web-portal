import jwt from 'jsonwebtoken';

const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

export function signToken(user) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not set. Add it to your .env file.');
  }

  const payload = {
    _id: user._id.toString(),
    username: user.username,
    email: user.email,
  };

  return jwt.sign(payload, secret, { expiresIn: EXPIRES_IN });
}
