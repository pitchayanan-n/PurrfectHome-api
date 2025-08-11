import express from "express";
import * as catController from "../controllers/cat.controller.js"
import { authenticateCheck, isShelter } from "../middlewares/auth.middleware.js";

const shelterRoute = express.Router();

// get all cat
shelterRoute.get("/cats", catController.getAllCats);

// add new cat
shelterRoute.post("/cats",authenticateCheck, isShelter, catController.AddNewCat);

// update cat detail
shelterRoute.patch("/cats/:id",authenticateCheck, isShelter, catController.updateCatDetails);

// delete cat
shelterRoute.delete("/cats/:id", catController.deleteCat);

export default shelterRoute;
