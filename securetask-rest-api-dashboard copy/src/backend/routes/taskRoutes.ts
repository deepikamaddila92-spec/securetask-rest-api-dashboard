import { Router } from "express";
import { createTask, getTasks, getTask, updateTask, deleteTask } from "../controllers/taskController.js";
import { validateTaskCreate, validateTaskUpdate } from "../validators/taskValidator.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

// Apply authenticated shield to all sub-routes
router.use(protect as any);

// Task Direct Operations & Queries
router.route("/")
  .get(asyncHandler(getTasks))
  .post(validateTaskCreate, asyncHandler(createTask));

// Task Resource Specific CRUD Operations
router.route("/:id")
  .get(asyncHandler(getTask))
  .put(validateTaskUpdate, asyncHandler(updateTask))
  .delete(asyncHandler(deleteTask));

export const taskRouter = router;
