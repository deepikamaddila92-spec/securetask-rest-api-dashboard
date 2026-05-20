import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middleware/auth.js";
import { AppError } from "../utils/appError.js";
import { DataStore } from "../services/store.js";

/**
 * Gets the string representation of creator ID from task record safely.
 */
const getCreatorId = (task: any): string => {
  if (!task || !task.createdBy) return "";
  if (typeof task.createdBy === "object") {
    return (task.createdBy._id || task.createdBy.id || "").toString();
  }
  return task.createdBy.toString();
};

/**
 * @desc    Create a new task
 * @route   POST /api/v1/tasks
 * @access  Private
 */
export const createTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const { title, description, status } = req.body;
  const userId = req.user?.id;

  if (!userId) {
    return next(new AppError("User context missing. Please re-authenticate.", 401));
  }

  const task = await DataStore.createTask({
    title,
    description,
    status,
    createdBy: userId,
  });

  res.status(201).json({
    status: "success",
    data: {
      task,
    },
  });
};

/**
 * @desc    Get all tasks (Users get their own, Admins fetch all tasks)
 * @route   GET /api/v1/tasks
 * @access  Private
 */
export const getTasks = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const user = req.user;
  if (!user) {
    return next(new AppError("User context missing.", 401));
  }

  // Admin sees everything; normal users are restricted to their own entries
  const queryFilter = user.role === "admin" ? {} : { createdBy: user.id };
  const tasks = await DataStore.getTasks(queryFilter);

  res.status(200).json({
    status: "success",
    results: tasks.length,
    data: {
      tasks,
    },
  });
};

/**
 * @desc    Get a single task by ID
 * @route   GET /api/v1/tasks/:id
 * @access  Private
 */
export const getTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const user = req.user;
  const taskId = req.params.id;

  if (!user) {
    return next(new AppError("User context missing.", 401));
  }

  const task = await DataStore.findTaskById(taskId);
  if (!task) {
    return next(new AppError("Requested task was not found.", 404));
  }

  // RBAC Access validation
  const creatorId = getCreatorId(task);
  if (user.role !== "admin" && creatorId !== user.id) {
    return next(new AppError("Access Denied. You do not own this task resource.", 403));
  }

  res.status(200).json({
    status: "success",
    data: {
      task,
    },
  });
};

/**
 * @desc    Update a task (title, description, status)
 * @route   PUT /api/v1/tasks/:id
 * @access  Private
 */
export const updateTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const user = req.user;
  const taskId = req.params.id;
  const { title, description, status } = req.body;

  if (!user) {
    return next(new AppError("User context missing.", 401));
  }

  const task = await DataStore.findTaskById(taskId);
  if (!task) {
    return next(new AppError("Requested task was not found to apply updates.", 404));
  }

  // RBAC Access validation
  const creatorId = getCreatorId(task);
  if (user.role !== "admin" && creatorId !== user.id) {
    return next(new AppError("Access Denied. You cannot modify other users' tasks.", 403));
  }

  // Gather allowed updates
  const updates: any = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;

  const updatedTask = await DataStore.updateTask(taskId, updates);
  if (!updatedTask) {
    return next(new AppError("Failed to update task records.", 400));
  }

  res.status(200).json({
    status: "success",
    data: {
      task: updatedTask,
    },
  });
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/v1/tasks/:id
 * @access  Private
 */
export const deleteTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const user = req.user;
  const taskId = req.params.id;

  if (!user) {
    return next(new AppError("User context missing.", 401));
  }

  const task = await DataStore.findTaskById(taskId);
  if (!task) {
    return next(new AppError("Requested task was not found to execute deletion.", 404));
  }

  // RBAC Access validation
  const creatorId = getCreatorId(task);
  if (user.role !== "admin" && creatorId !== user.id) {
    return next(new AppError("Access Denied. You cannot delete other users' tasks.", 403));
  }

  const success = await DataStore.deleteTask(taskId);
  if (!success) {
    return next(new AppError("Failed to complete task deletion operations.", 400));
  }

  res.status(200).json({
    status: "success",
    message: "Task has been completely destroyed.",
    id: taskId,
  });
};
