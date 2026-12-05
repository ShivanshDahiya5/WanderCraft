import express from 'express';
import { body } from 'express-validator';
import {
  getDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
} from '../controllers/destinationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

const destinationValidation = [
  body('name').trim().notEmpty().withMessage('Destination name is required.'),
  body('country').trim().notEmpty().withMessage('Country is required.'),
  body('description')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters.'),
  body('category')
    .isIn(['Adventure', 'Beach', 'Heritage', 'Hill Station', 'City', 'Wildlife', 'Wellness'])
    .withMessage('Invalid destination category.'),
  body('bestSeason').trim().notEmpty().withMessage('Best season is required.'),
  body('images')
    .isArray({ min: 1 })
    .withMessage('At least one image URL is required.'),
];

router.get('/', getDestinations);
router.get('/:id', getDestinationById);
router.post(
  '/',
  protect,
  authorize('admin'),
  destinationValidation,
  validateRequest,
  createDestination
);
router.put('/:id', protect, authorize('admin'), updateDestination);
router.delete('/:id', protect, authorize('admin'), deleteDestination);

export default router;
