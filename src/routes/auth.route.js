import express from "express";
import * as authController from "../controllers/auth.controller.js"
import { loginSchema, registerSchema, validate } from "../validations/validator.js";
import { authenticateCheck } from "../middlewares/auth.middleware.js";

const authRoute = express.Router();

authRoute.post("/register", validate(registerSchema), authController.registerUser);
authRoute.post("/login", validate(loginSchema), authController.loginUser);
authRoute.get("/me", authenticateCheck, authController.getMe)

export default authRoute;
