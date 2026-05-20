import { Router } from "express";
import { register, login, getMe, logout } from "../controllers/authController.js";
import { validateRegister, validateLogin } from "../validators/authValidator.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

// Public Authentication Endpoints
router.post("/register", validateRegister, asyncHandler(register));
router.post("/login", validateLogin, asyncHandler(login));

// Private Authenticated Context
router.get("/me", protect as any, asyncHandler(getMe));
router.post("/logout", protect as any, asyncHandler(logout));

export const authRouter = router;
