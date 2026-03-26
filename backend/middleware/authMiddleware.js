
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { promisify } = require('util');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

exports.restrictToRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            console.warn(`Unauthorized access attempt to ${req.path} from IP: ${req.ip}`);
            return res.status(401).json({ 
                status: 'fail',
                message: 'Unauthorized - Authentication required' 
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            console.warn(`Access denied for user ${req.user.email} (role: ${req.user.role}) attempting to access ${req.path} (requires: ${allowedRoles.join(', ')})`);
            return res.status(403).json({ 
                status: 'fail',
                message: `Access denied. Required roles: ${allowedRoles.join(', ')}` 
            });
        }
        
        // Log successful access for sensitive operations
        if (req.path.includes('/backup') || req.path.includes('/restore') || req.path.includes('/database')) {
            console.log(`User ${req.user.email} (role: ${req.user.role}) accessed ${req.method} ${req.path} from IP: ${req.ip}`);
        }
        
        next();
    };
}

exports.protect = async (req, res, next) => {
     let token;

  // Get token from Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    //return next(new AppError('You are not logged in! Please log in to get access.', 401));
    return res.status(401).json({
      status: 'fail',
      message: 'You are not logged in! Please log in to get access.'
    })
  }

  try {
    // Verify token
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

    // Check if user still exists
    const currentUser = await User.findByPk(decoded.id);
    if (!currentUser) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    // Attach user to request
    req.user = currentUser;
    next();
  } catch (err) {
    return next(new AppError('Invalid token. Please log in again.', 401));
  }
}