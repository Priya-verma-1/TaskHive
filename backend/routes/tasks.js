const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');

router.use(protect);

// Helper: check if user is member of project
const checkProjectMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return { error: 'Project not found', status: 404 };
  const member = project.members.find(m => m.user.toString() === userId.toString());
  if (!member) return { error: 'Access denied', status: 403 };
  return { project, member };
};

// @GET /api/tasks/my - Get tasks assigned to me
router.get('/my', async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('project', 'name color')
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @GET /api/tasks/dashboard - Dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    // Get all projects user is in
    const projects = await Project.find({ 'members.user': req.user._id });
    const projectIds = projects.map(p => p._id);

    const [totalTasks, myTasks, overdueTasks, tasksByStatus] = await Promise.all([
      Task.countDocuments({ project: { $in: projectIds } }),
      Task.countDocuments({ assignedTo: req.user._id }),
      Task.countDocuments({
        project: { $in: projectIds },
        dueDate: { $lt: new Date() },
        status: { $ne: 'done' }
      }),
      Task.aggregate([
        { $match: { project: { $in: projectIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    const statusCounts = { todo: 0, 'in-progress': 0, review: 0, done: 0 };
    tasksByStatus.forEach(t => { statusCounts[t._id] = t.count; });

    // Recent tasks
    const recentTasks = await Task.find({ project: { $in: projectIds } })
      .populate('project', 'name color')
      .populate('assignedTo', 'name avatar')
      .sort({ updatedAt: -1 })
      .limit(8);

    // Upcoming due tasks
    const upcomingTasks = await Task.find({
      assignedTo: req.user._id,
      dueDate: { $gte: new Date() },
      status: { $ne: 'done' }
    })
      .populate('project', 'name color')
      .sort({ dueDate: 1 })
      .limit(5);

    res.json({
      stats: {
        totalTasks,
        myTasks,
        overdueTasks,
        totalProjects: projects.length,
        statusCounts
      },
      recentTasks,
      upcomingTasks
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @GET /api/tasks/project/:projectId - Get tasks for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    const { error, status } = await checkProjectMember(req.params.projectId, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const { status: taskStatus, priority, assignedTo, search } = req.query;
    const filter = { project: req.params.projectId };

    if (taskStatus) filter.status = taskStatus;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @POST /api/tasks - Create task
router.post('/', [
  body('title').trim().notEmpty().withMessage('Task title is required').isLength({ max: 200 }),
  body('project').notEmpty().withMessage('Project is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('status').optional().isIn(['todo', 'in-progress', 'review', 'done'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const { project: projectId } = req.body;
    const { error, status } = await checkProjectMember(projectId, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const task = await Task.create({
      ...req.body,
      createdBy: req.user._id
    });

    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    res.status(201).json({ message: 'Task created', task });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @PUT /api/tasks/:id - Update task
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const { error, status } = await checkProjectMember(task.project, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name color');

    res.json({ message: 'Task updated', task: updated });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @DELETE /api/tasks/:id - Delete task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const { error, status, member } = await checkProjectMember(task.project, req.user._id);
    if (error) return res.status(status).json({ message: error });

    // Only task creator or project admin can delete
    const isCreator = task.createdBy.toString() === req.user._id.toString();
    const isAdmin = member.role === 'admin';

    if (!isCreator && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @PATCH /api/tasks/:id/status - Quick status update
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['todo', 'in-progress', 'review', 'done'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const { error, status: errStatus } = await checkProjectMember(task.project, req.user._id);
    if (error) return res.status(errStatus).json({ message: error });

    task.status = status;
    await task.save();

    res.json({ message: 'Status updated', task });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
