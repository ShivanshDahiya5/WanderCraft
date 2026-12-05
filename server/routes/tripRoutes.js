import express from 'express';
import { body } from 'express-validator';
import {
  getMyTrips,
  createTrip,
  getTripById,
  updateTrip,
  deleteTrip,
  addItineraryItem,
  updateItineraryItem,
  deleteItineraryItem,
  reorderItineraryItems,
} from '../controllers/tripController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getMyTrips);
router.post(
  '/',
  [
    body('destinationId').notEmpty().withMessage('Destination is required.'),
    body('title').trim().notEmpty().withMessage('Trip title is required.'),
    body('startDate').notEmpty().withMessage('Start date is required.'),
    body('endDate').notEmpty().withMessage('End date is required.'),
  ],
  validateRequest,
  createTrip
);

router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);

router.post(
  '/:id/itinerary',
  [
    body('dayNumber').isInt({ min: 1 }).withMessage('Day number must be at least 1.'),
    body('title').trim().notEmpty().withMessage('Activity title is required.'),
  ],
  validateRequest,
  addItineraryItem
);
router.put('/:id/itinerary/reorder', reorderItineraryItems);
router.put('/:id/itinerary/:itemId', updateItineraryItem);
router.delete('/:id/itinerary/:itemId', deleteItineraryItem);

export default router;
