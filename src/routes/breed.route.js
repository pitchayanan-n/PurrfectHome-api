import express from "express";
import * as breedController from "../controllers/breed.controller.js";

const breedRoute = express.Router();

breedRoute.get("/", breedController.getAllBreeds);
breedRoute.post("/", breedController.AddNewBreeds);

export default breedRoute;
