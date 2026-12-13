import express from 'express';
import { body } from 'express-validator';
import {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  updateComplaintStatus,
  getUserDashboardStats,
} from '../controllers/complaintController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

const CATEGORIES = [
  'Technical Issue',
  'Service Issue',
  'Billing Issue',
  'Infrastructure',
  'Other',
];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

router.use(protect);

router.get('/stats', getUserDashboardStats);

router
  .route('/')
  .post(
    [
      body('title')
        .trim()
        .isLength({ min: 5, max: 120 })
        .withMessage('Title must be between 5 and 120 characters'),
      body('description')
        .trim()
        .isLength({ min: 10, max: 2000 })
        .withMessage('Description must be between 10 and 2000 characters'),
      body('category')
        .isIn(CATEGORIES)
        .withMessage('Invalid complaint category'),
      body('priority')
        .optional()
        .isIn(PRIORITIES)
        .withMessage('Invalid priority level'),
      body('location')
        .optional()
        .trim()
        .isLength({ max: 120 })
        .withMessage('Location cannot exceed 120 characters'),
      validateRequest,
    ],
    createComplaint
  )
  .get(getComplaints);

router
  .route('/:id')
  .get(getComplaintById)
  .put(
    [
      body('title')
        .optional()
        .trim()
        .isLength({ min: 5, max: 120 })
        .withMessage('Title must be between 5 and 120 characters'),
      body('description')
        .optional()
        .trim()
        .isLength({ min: 10, max: 2000 })
        .withMessage('Description must be between 10 and 2000 characters'),
      body('category')
        .optional()
        .isIn(CATEGORIES)
        .withMessage('Invalid complaint category'),
      body('priority')
        .optional()
        .isIn(PRIORITIES)
        .withMessage('Invalid priority level'),
      validateRequest,
    ],
    updateComplaint
  )
  .delete(deleteComplaint);

router.patch(
  '/:id/status',
  authorizeRoles('admin'),
  [
    body('status').optional().isIn(STATUSES).withMessage('Invalid status'),
    body('priority')
      .optional()
      .isIn(PRIORITIES)
      .withMessage('Invalid priority'),
    body('resolutionNotes')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Resolution notes cannot exceed 1000 characters'),
    validateRequest,
  ],
  updateComplaintStatus
);

export default router;
