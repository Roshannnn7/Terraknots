const express = require('express');
const router = express.Router();
const {
    createOrder,
    getMyOrders,
    getOrderById,
    trackOrder,
    getAllOrders,
    updateOrderStatus,
    updateTracking,
    updatePaymentStatus,
    resendOrderEmail,
    cancelOrder,
    getOrderStats,
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Strict login required to create and view orders
router.post('/', protect, createOrder);
router.post('/track', trackOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/stats/summary', protect, admin, getOrderStats);
router.get('/:id', protect, getOrderById);

router.get('/', protect, admin, getAllOrders);
router.put('/:id/status', protect, admin, updateOrderStatus);
router.put('/:id/tracking', protect, admin, updateTracking);
router.put('/:id/payment', protect, admin, updatePaymentStatus);
router.put('/:id/payment-status', protect, admin, updatePaymentStatus);
router.post('/:id/resend-email', protect, admin, resendOrderEmail);
router.put('/:id/cancel', protect, cancelOrder);

module.exports = router;
