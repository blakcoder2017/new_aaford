const { Op } = require('sequelize');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');


const isValid = (val) => val && val.trim() !== '' && !['All', 'All Regions', 'All Districts', 'All Communities', 'All Genders'].includes(val);


exports.getAllUsers = catchAsync(async (req, res, next) => {
    const {searchTerm} = req.query;

    const filters = {};
    const searchConditions = [];

      if (isValid(searchTerm)) {
        const keyword = `%${searchTerm.trim()}%`;
        searchConditions.push(
          { name: { [Op.like]: keyword } }
        );
      }

  if (isValid(searchTerm)) {
    const keyword = `%${searchTerm.trim()}%`;
    searchConditions.push(
      { beneficiary_id: { [Op.like]: keyword } },
      { name: { [Op.like]: keyword } },
      { phone_number: { [Op.like]: keyword } }
    );
  }

   const where = {
    ...filters,
    ...(searchConditions.length > 0 ? { [Op.or]: searchConditions } : {})
  }

  const options = { where };

    const {count, rows} = await User.findAndCountAll({
        options,
        attributes: { exclude: ['password'] }, // Exclude password from the response
    });

    res.status(200).json({
        status: 'success',
        results: count,
        data: {
            users:rows,
        },
    });
});

exports.createUser = catchAsync(async (req, res, next) => {
    const { name, email, password, role, status } = req.body;

    // Check if user with the same email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
        return res.status(400).json({
            status: 'fail',
            message: 'Email already in use',
        });
    }

    const user = await User.create({ name, email, password, role, status });

    // Exclude password from response
    const { password: _, ...userData } = user.get({ plain: true });

    res.status(201).json({
        status: 'success',
        data: {
            user: userData,
        },
    });
});

exports.getUser = catchAsync(async (req, res, next) => {
    const user = await User.findByPk(req.params.id, {
        attributes: { exclude: ['password'] }, // Exclude password from the response
    });

    if (!user) {
       // return next(new AppError('User not found.', 404));
        return res.status(404).json({
            status: 'fail',
            message: 'No user found with that ID',
        });
    }

    res.status(200).json({
        status: 'success',
        data: {
            user,
        },
    });
});

exports.updateUser = catchAsync(async (req, res, next) => {
    console.log(req.body);
    const { name, email, status, role} = req.body;

    const user = await User.findByPk(req.params.id);
    if (!user) {
        //return next(new AppError('User not found', 404));
        return res.status(404).json({
            status: 'fail',
            message: 'No user found with that ID',
        }); 
    }

    // Update user details
    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role  || user.role;
    user.status = status || user.status

    await user.save();

    res.status(200).json({
        status: 'success',
        data: {
            user,
        },
    });
});

exports.updatePassword = catchAsync(async (req, res, next) => {
  console.log(req.body);
  console.log(req.params.id)

  const { currentPassword, newPassword } = req.body;

  // Fetch user and explicitly include the password field
  const user = await User.findByPk(req.params.id, {
    attributes: ['id', 'password','mustChangePassword'],
  });

  if (!user) {
   // return next(new AppError('User not found', 404));
    return res.status(404).json({
      status: 'fail',
      message: 'No user found with that ID',
    });
  }

  // Check if current password is correct
  const isCorrectPassword = await user.correctPassword(currentPassword, user.password);
  if (!isCorrectPassword) {
   // return next(new AppError('Current password is incorrect', 401));
    return res.status(401).json({
      status: 'fail',
      message: 'Current password is incorrect',
    });
  }

  // Update password and save (triggers beforeUpdate hook to hash)
  user.password = newPassword;
  user.mustChangePassword = false;
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Password updated successfully',
  });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
    const user = await User.findByPk(req.params.id);
    if (!user) {
       // return next(new AppError('User not found', 404));
        return res.status(404).json({
            status: 'fail',
            message: 'No user found with that ID',
        }); 
    }

    await user.destroy();

    res.status(200).json({
        status: 'success',
        message: 'User deleted successfully',
    });
});


exports.updateUserRole = catchAsync(async (req, res, next) => {
    const { role } = req.body;

    if (!['admin', 'entry', 'manager', 'user'].includes(role)) {
        //return next(new AppError('Invalid role provided', 400));
        return res.status(400).json({
            status: 'fail',
            message: 'Invalid role provided. Allowed roles are: admin, entry, manager, user.',
        }); 
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
        //return next(new AppError('User not found', 404));
        return res.status(404).json({
            status: 'fail',
            message: 'No user found with that ID',
        });
    }

    user.role = role;
    await user.save();

    res.status(200).json({
        status: 'success',
        data: {
            user,
        },
    });
});

// exports.getMe = catchAsync(async (req, res, next) => {
//     // req.user is populated by your authentication middleware (e.g., authController.protect)
//     // It should contain the authenticated user's ID.
//     if (!req.user || !req.user.id) {
//         return res.status(401).json({
//             status: 'fail',
//             message: 'User not authenticated for this action.'
//         })
//     }

// //     const user = await User.findByPk(req.user.id, {
// //         attributes: { exclude: ['password'] }, // Ensure password is never sent back
// //     });

// //     if (!user) {
    
// //           return res.status(401).json({
// //             status: 'fail',
// //             message: 'User profile not found.'
// //         })
// //     }

// //     res.status(200).json({
// //         status: 'success',
// //         data: {
// //             user,
// //         },
// //     });
// // });

exports.getMe = catchAsync(async (req, res, next) => {
  // Ensure the user is authenticated

  const userId = req?.user?.id;

  if (!userId) {
    return next(new AppError('User not authenticated for this action.', 401));
  }

  // Retrieve user without the password field
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password'] },
  });

  if (!user) {
    return next(new AppError('User profile not found.', 404));
  }

  // Send sanitized user object
  res.status(200).json({
    status: 'success',
    data: {
      user,
    },
  });
});


exports.updateMe = catchAsync(async (req, res, next) => {
    // req.user should be available from the protect middleware
    if (!req.user || !req.user.id) {
        return next(new AppError('User not authenticated.', 401));
    }

    // Filter out disallowed fields from req.body
    const filteredBody = {};
    const allowedFields = ['name', 'email']; // Only name and email can be updated by user
    Object.keys(req.body).forEach(el => {
        if (allowedFields.includes(el)) filteredBody[el] = req.body[el];
    });

    const user = await User.findByPk(req.user.id);

    if (!user) {
        return next(new AppError('User not found.', 404)); // Should not happen if authenticated
    }

    // Update the user instance with filtered data
    // Use `set` and `save` to trigger hooks (e.g., password hashing if it were allowed)
    // and validation.
    user.set(filteredBody);
    await user.save({ fields: Object.keys(filteredBody) }); // Only save changed fields

    // Exclude password from response
    const { password: _, ...updatedUserMe } = user.get({ plain: true });

    res.status(200).json({
        status: 'success',
        data: {
            user: updatedUserMe,
        },
    });
});