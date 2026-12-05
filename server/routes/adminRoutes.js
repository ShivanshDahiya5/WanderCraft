import express from 'express';
import { body } from 'express-validator';
import {
  getAdminReports,
  getAllUsers,
  updateUserByAdmin,
  getAllPackagesAdmin,
  updatePackageStatusAdmin,
  getAllBookingsAdmin,
  overrideBookingAdmin,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/reports', getAdminReports);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUserByAdmin);
router.get('/packages', getAllPackagesAdmin);
router.put(
  '/packages/:id/status',
  [
    body('status')
      .isIn(['active', 'inactive'])
      .withMessage('Status must be active or inactive.'),
  ],
  validateRequest,
  updatePackageStatusAdmin
);
router.get('/bookings', getAllBookingsAdmin);
router.put('/bookings/:id/override', overrideBookingAdmin);

export default router;
