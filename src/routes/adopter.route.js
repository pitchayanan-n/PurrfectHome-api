import express from "express";
import * as applicationController from "../controllers/application.controller.js"
import * as catController from "../controllers/cat.controller.js"
import { authenticateCheck } from "../middlewares/auth.middleware.js";

const adopterRoute = express.Router();

// create new application
adopterRoute.post("/application",authenticateCheck, applicationController.createApplication)

// get cat by ID
adopterRoute.get("/cats/:id", catController.getCatById)

export default adopterRoute;
