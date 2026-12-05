import express from 'express';
import { body } from 'express-validator';
import {
  createBooking,
  getMyBookings,
  getProviderBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('packageId').notEmpty().withMessage('Package ID is required.'),
    body('startDate').notEmpty().withMessage('Start date is required.'),
    body('endDate').notEmpty().withMessage('End date is required.'),
  ],
  validateRequest,
  createBooking
);

router.get('/my', getMyBookings);
router.get('/provider', authorize('provider', 'admin'), getProviderBookings);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);
router.put(
  '/:id/status',
  authorize('provider', 'admin'),
  [
    body('status')
      .isIn(['Confirmed', 'Rejected', 'Completed', 'Cancelled'])
      .withMessage('Invalid booking status transition.'),
  ],
  validateRequest,
  updateBookingStatus
);

export default router;
