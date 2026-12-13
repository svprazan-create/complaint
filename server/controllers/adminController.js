import Complaint from '../models/Complaint.js';
import User from '../models/User.js';

// @desc    Get admin dashboard analytics & overview
// @route   GET /api/admin/dashboard
// @access  Private/Admin
export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      statusCounts,
      priorityCounts,
      categoryCounts,
      recentComplaints,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', isActive: true }),
      Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Complaint.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Complaint.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(6),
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

    const totalComplaints = Object.values(statusMap).reduce(
      (sum, val) => sum + val,
      0
    );

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalComplaints,
          pending: statusMap.Pending,
          inProgress: statusMap['In Progress'],
          resolved: statusMap.Resolved,
          rejected: statusMap.Rejected,
          totalUsers,
          activeUsers,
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
        categoryDistribution: categoryCounts.map((item) => ({
          name: item._id,
          value: item.count,
        })),
        recentComplaints,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const query = {};

    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status
// @route   PATCH /api/admin/users/:id/status
// @access  Private/Admin
export const updateUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account',
      });
    }

    user.isActive =
      typeof req.body.isActive === 'boolean'
        ? req.body.isActive
        : !user.isActive;

    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};
