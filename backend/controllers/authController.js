// const jwt = require('jsonwebtoken');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const signToken = require('../utils/signToken'); // Assuming signToken is for JWT signing

exports.signup = catchAsync(async (req, res, next) => {
    console.log('Signup start');
    const { name, email, password, role, status } = req.body; 

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const existingUserFromToken = await User.findByPk(decoded.id);
            if (existingUserFromToken) {
                // Return 400 if an already valid token is sent with a signup request
                return res.status(400).json({
                  status: 'fail',
                  message: 'You are already signed up and logged in.'
                })
            }
        } catch (err) {
            // Token invalid or expired — allow signup to continue. No action needed here.
        }
    }
    // --- End Authentication check ---

    // Check if user already exists by email
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
        return res.status(400).json({
          status: 'fail',
          message: 'Email already exists'
        });
    }
    console.log('Creating user during signup process...');

    // Create new user
    // For general signup, `role` might default to 'user' or be assigned based on business logic,
    // not directly from req.body unless it's a public role selection.
    const newUser = await User.create({ name, email, password, role: role || 'User', status: status || 'active' }); // Default role if not provided

    if (!newUser) {
        return res.status(400).json({
          status: 'fail',
          message: 'Failed to create user'
        })
    }

    // Generate new JWT token for the newly signed-up user
    const newToken = signToken(newUser.id); // Use your signToken utility

    // Send response with token and new user data (excluding password)
    res.status(201).json({
        status: 'success',
        token: newToken,
        data: {
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                status: newUser.status
            },
        },
    });
});

exports.login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    // 1. Validate email and password
    if (!email || !password) {
        return res.status(400).json({
            status: 'fail',
            message: 'Please provide email and password',
        });
    }

    // 2. Find user with password explicitly included
    const user = await User.findOne({
        where: { email },
        attributes: ['id', 'name', 'email', 'password', 'role', 'status','mustChangePassword'],
    });

    // 3. Check if user exists and password is correct
    // The `correctPassword` method is typically a method defined on your User model instance
    const isPasswordCorrect = user && await user.correctPassword(password, user.password);
    if (!isPasswordCorrect) {
          return res.status(401).json({
            status: 'fail',
            message: 'Incorrect email or password',
        });
    }

    if (user.status === 'deactivated') {
   
    return res.status(403).json({
      status: 'fail',
      message: 'Your account has been deactivated. Please contact support team.'
    })
  }

    // 4. Generate JWT
    const token = signToken(user.id);

    // 5. Send response
    res.status(200).json({
        status: 'success',
        token,
        data: {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                mustChangePassword: user.mustChangePassword,
            },
        },
    });
});

exports.logout = (req, res) => {
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000), // expires in 10s
        httpOnly: true,
    });
    // Invalidate the token by not sending it back to the client
    res.status(200).json({
        status: 'success',
        message: 'Logged out successfully',
    });
};

// --- NEW FUNCTION: exports.createUser (for admin/manager roles) ---
exports.createUser = catchAsync(async (req, res, next) => {
    const { name, email, password, role, status } = req.body;

    // Basic validation
    if (!name || !email || !password || !role || !status) {

           return res.status(400).json({
            status: 'fail',
            message: 'Please provide name, email, password, and role for the new user.',
        });
    }

    // Check if user already exists by email
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
           return res.status(400).json({
            status: 'fail',
            message: `User with email ${email} already exists.`
        });
    }

    // Create the new user
    const newUser = await User.create({ name, email, password, role });

    if (!newUser) {
           return res.status(500).json({
            status: 'fail',
            message: 'Failed to create user.',
        });// 500 for server-side failure
    }

   
    res.status(201).json({
        status: 'success',
        message: 'User created successfully!',
        data: {
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                status: newUser.status, 
                createdAt: newUser.createdAt, 
            },
        },
    });
});

exports.updateUser = catchAsync(async (req, res, next) => {
    const { id } = req.params; // User ID from URL parameter
    const { name, email, role, status } = req.body; // Data to update
    // Password is NOT updated via this route, based on frontend logic

    const user = await User.findByPk(id);

    if (!user) {
           return res.status(404).json({
            status: 'fail',
            message: 'User not found.',
        });
        
    }

    // Prevent updating email to an email that already exists for another user
    if (email && email !== user.email) {
        const existingUserWithEmail = await User.findOne({ where: { email } });
        if (existingUserWithEmail && existingUserWithEmail.id !== user.id) {
            return next(new AppError(`User with email ${email} already exists.`, 400));
        }
    }

    // Update user properties
    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;
    user.status = status || user.status; // Allow status update

    await user.save(); // Save changes to the database

    res.status(200).json({
        status: 'success',
        message: 'User updated successfully',
        data: {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status,
                createdAt: user.createdAt,
                // Do NOT include sensitive info like password
            },
        },
    });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
    const { id } = req.params; // User ID from URL parameter

    const user = await User.findByPk(id);

    if (!user) {
        return next(new AppError('User not found.', 404));
           return res.status(404).json({
            status: 'fail',
            message: 'User not Found.',
        });
    }

    await user.destroy(); // Delete the user

    res.status(204).json({ // 204 No Content for successful deletion
        status: 'success',
        data: null,
    });
});

// --- END NEW FUNCTIONS ---