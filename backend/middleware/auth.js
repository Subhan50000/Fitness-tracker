const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
 
  let token;

  try {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];

      if (!token) {
        return res.status(401).json({ message: 'Token Not Found' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return res.status(401).json({ message: 'User Not Found' });
      }

      req.user = user;
      return next();
    } else {
      return res.status(401).json({ message: 'Authorization Not Found' });
    }
  } catch (error) {
    console.error('Auth Middleware Error:', error.message);
    return res.status(401).json({ message: 'Token Is Invalid' });
  }
   if (user.isBlocked) {
  return res.status(403).json({
    message: 'Your account is blocked by admin'
  });
}
};

module.exports = { protect };