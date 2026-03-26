const express = require('express');
const { getAllUsers, getUser, updateUser, updatePassword, updateUserRole,deleteUser , getMe, updateMe} = require('../controllers/userController');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const { signup, login, logout, createUser } = require('../controllers/authController');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('create-user', protect, restrictToRoles('admin','manager'), createUser)
router.get('/logout', logout);

router.get('/users', protect, restrictToRoles('admin','manager'), getAllUsers);
router.get('/users/:id', protect, restrictToRoles('admin','entry','manager','user'), getUser);
router.patch('/users/:id', protect, restrictToRoles('admin','entry','manager','user'), updateUser);
router.patch('/users/password/:id', protect, restrictToRoles('admin','entry','manager','user'), updatePassword);
router.patch('/users/role/:id', protect, restrictToRoles('admin','manager'), updateUserRole);
router.delete('/users/:id', protect, restrictToRoles('admin','manager'), deleteUser)

// router.get('/me/:id', protect, restrictToRoles('admin','entry','manager','user'), getMe); 
router.get('users/me', protect, restrictToRoles('admin','entry','manager','user'), getMe); 
router.patch('/updateMe', protect, restrictToRoles('admin','entry','manager','user'), updateMe); // Current user updates their own name/email


module.exports = router;