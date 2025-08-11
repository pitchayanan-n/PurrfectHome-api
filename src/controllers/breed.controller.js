import prisma from "../config/prisma.config.js";

export const getAllBreeds = async (req, res, next) => {
  try {
    const breeds = await prisma.breed.findMany({});

    res.json({
      message: "This is all breeds",
      result: breeds,
    });
  } catch (err) {
    next(err);
  }
};

export const AddNewBreeds = async (req, res, next) => {
  try {
    const { breedName, description } = req.body;

    const newBreed = { breedName, description };

    const rs = await prisma.breed.create({ data: newBreed });

    res.status(201).json({
      message: "Add New Breed Successful",
      result: rs,
    });
  } catch (err) {
    next(err);
  }
};
