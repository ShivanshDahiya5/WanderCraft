import express from 'express';
import { body } from 'express-validator';
import {
  getPackages,
  getMyPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
} from '../controllers/packageController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

const packageValidation = [
  body('destinationId').notEmpty().withMessage('Destination is required.'),
  body('title').trim().notEmpty().withMessage('Package title is required.'),
  body('description')
    .trim()
    .isLength({ min: 15 })
    .withMessage('Description must be at least 15 characters.'),
  body('durationDays')
    .isInt({ min: 1, max: 60 })
    .withMessage('Duration must be between 1 and 60 days.'),
  body('price').isFloat({ min: 1 }).withMessage('Price must be greater than 0.'),
  body('capacity')
    .isInt({ min: 1, max: 500 })
    .withMessage('Capacity must be between 1 and 500.'),
  body('images')
    .isArray({ min: 1 })
    .withMessage('At least one image URL is required.'),
];

router.get('/', getPackages);
router.get('/mine', protect, authorize('provider', 'admin'), getMyPackages);
router.get('/:id', optionalAuth, getPackageById);
router.post(
  '/',
  protect,
  authorize('provider', 'admin'),
  packageValidation,
  validateRequest,
  createPackage
);
router.put('/:id', protect, authorize('provider', 'admin'), updatePackage);
router.delete('/:id', protect, authorize('provider', 'admin'), deletePackage);

export default router;
