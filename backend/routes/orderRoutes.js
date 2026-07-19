const express = require('express');
const {
  createOrder,
  verifyPayment,
  listMyOrders,
  getOrder,
  updateOrderStatus
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', createOrder);
router.post('/verify-payment', verifyPayment);
router.get('/mine', listMyOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', authorize('seller', 'admin'), updateOrderStatus);

module.exports = router;
