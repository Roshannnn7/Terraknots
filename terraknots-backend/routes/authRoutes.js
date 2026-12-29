const express = require('express');
const router = express.Router();
const {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    updateAdminCredentials,
    forgotPassword,
    resetPassword,
    addAddress,
    updateAddress,
    deleteAddress,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:resetToken', resetPassword);

router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.put('/admin-credentials', protect, admin, updateAdminCredentials);

router.post('/addresses', protect, addAddress);
router.put('/addresses/:addressId', protect, updateAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);

module.exports = router;
