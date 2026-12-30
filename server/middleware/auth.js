const jwt = require('jsonwebtoken');

const JWT_SECRET = () => process.env.JWT_SECRET || 'dev_secret_change_me';

function signToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET(), { expiresIn: '7d' });
}

// Protects routes: expects header  Authorization: Bearer <token>
function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Not authorised, token missing' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET());
    req.user = { id: decoded.id };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Session expired or token invalid, please log in again' });
  }
}

module.exports = { protect, signToken };
