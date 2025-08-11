import express from "express";
import * as adminController from "../controllers/admin.controller.js"
import * as catController from "../controllers/cat.controller.js"

const adminRoute = express.Router();

// get all users
adminRoute.get("/users", adminController.getAllUsers);

// get all cats
adminRoute.get("/cats", catController.getAllCats);

// get all applications
adminRoute.get("/applications", adminController.getAllApplications);

// get all adoptions
adminRoute.get("/adoptions", adminController.getAllAdoptions);

// get application by id
adminRoute.get("/applications/:id", adminController.getApplicationById);

adminRoute.post("/applications/:id/adopt", adminController.finalizeAdoption)

export default adminRoute;
