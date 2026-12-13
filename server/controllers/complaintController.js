import Complaint from '../models/Complaint.js';
import { createNotification } from '../services/notificationService.js';

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private
export const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority, location } = req.body;

    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority: priority || 'Medium',
      location: location || '',
      user: req.user._id,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          changedBy: req.user._id,
          note: 'Complaint submitted',
        },
      ],
    });

    await createNotification({
      recipient: req.user._id,
      title: 'Complaint Submitted',
      message: `Your complaint "${complaint.title}" has been received and is pending review.`,
      relatedComplaint: complaint._id,
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: { complaint },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaints (own for user, all for admin) with search, filter, pagination
// @route   GET /api/complaints
// @access  Private
export const getComplaints = async (req, res, next) => {
  try {
    const {
      search,
      status,
      priority,
      category,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};

    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const sortOrder = order === 'asc' ? 1 : -1;
    const allowedSortFields = ['createdAt', 'updatedAt', 'priority', 'status'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';

    const [complaints, total] = await Promise.all([
      Complaint.find(query)
        .populate('user', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Complaint.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        complaints,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user dashboard statistics
// @route   GET /api/complaints/stats
// @access  Private
export const getUserDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [statusCounts, priorityCounts, recentComplaints] = await Promise.all([
      Complaint.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Complaint.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Complaint.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title category priority status createdAt'),
    ]);

    const statusMap = {
      Pending: 0,
      'In Progress': 0,
      Resolved: 0,
      Rejected: 0,
    };
    statusCounts.forEach((item) => {
      statusMap[item._id] = item.count;
    });

    const priorityMap = {
      Low: 0,
      Medium: 0,
      High: 0,
      Critical: 0,
    };
    priorityCounts.forEach((item) => {
      priorityMap[item._id] = item.count;
    });

    const total = Object.values(statusMap).reduce((sum, val) => sum + val, 0);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          total,
          pending: statusMap.Pending,
          inProgress: statusMap['In Progress'],
          resolved: statusMap.Resolved,
          rejected: statusMap.Rejected,
        },
        statusDistribution: Object.entries(statusMap).map(([name, value]) => ({
          name,
          value,
        })),
        priorityDistribution: Object.entries(priorityMap).map(
          ([name, value]) => ({
            name,
            value,
          })
        ),
        recentComplaints,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Private (Owner or Admin)
export const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email')
      .populate('statusHistory.changedBy', 'name role');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (
      req.user.role !== 'admin' &&
      complaint.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this complaint',
      });
    }

    res.status(200).json({
      success: true,
      data: { complaint },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint (Owner when Pending, or Admin)
// @route   PUT /api/complaints/:id
// @access  Private
export const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const isOwner = complaint.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this complaint',
      });
    }

    if (!isAdmin && complaint.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'You can only edit complaints that are still Pending',
      });
    }

    const { title, description, category, priority, location } = req.body;
    if (title !== undefined) complaint.title = title;
    if (description !== undefined) complaint.description = description;
    if (category !== undefined) complaint.category = category;
    if (priority !== undefined) complaint.priority = priority;
    if (location !== undefined) complaint.location = location;

    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully',
      data: { complaint },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete complaint (Owner when Pending, or Admin)
// @route   DELETE /api/complaints/:id
// @access  Private
export const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const isOwner = complaint.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this complaint',
      });
    }

    if (!isAdmin && complaint.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'You can only delete complaints that are still Pending',
      });
    }

    await complaint.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status, priority, or resolution notes (Admin only)
// @route   PATCH /api/complaints/:id/status
// @access  Private/Admin
export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, priority, resolutionNotes, assignedTo } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const previousStatus = complaint.status;

    if (status) {
      complaint.status = status;
      complaint.statusHistory.push({
        status,
        changedBy: req.user._id,
        note: resolutionNotes || `Status updated to ${status}`,
      });
    }

    if (priority) complaint.priority = priority;
    if (resolutionNotes !== undefined) {
      complaint.resolutionNotes = resolutionNotes;
    }
    if (assignedTo !== undefined) {
      complaint.assignedTo = assignedTo || null;
    }

    await complaint.save();

    if (status && status !== previousStatus) {
      await createNotification({
        recipient: complaint.user,
        title: `Complaint ${status}`,
        message: `Your complaint "${complaint.title}" status changed from ${previousStatus} to ${status}.`,
        relatedComplaint: complaint._id,
      });
    }

    const updated = await Complaint.findById(complaint._id)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email')
      .populate('statusHistory.changedBy', 'name role');

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      data: { complaint: updated },
    });
  } catch (error) {
    next(error);
  }
};
