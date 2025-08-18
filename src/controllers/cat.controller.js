import prisma from "../config/prisma.config.js";
import cloudinary from "../config/cloudinary.config.js";
import fs from "fs/promises";
import path from "path";

export const getAllCats = async (req, res, next) => {
  try {
    const { search, gender, breedId, status } = req.query;

    const cat = await prisma.cat.findMany({
      where: {
        name: {
          contains: search || undefined,
        },
        gender: gender || undefined,
        breedId: Number(breedId) || undefined,
        status: status || undefined,
      },
      include: {
        breed: true,
      },
    });

    res.json({
      message: "This is All Cats",
      result: cat,
    });
  } catch (err) {
    next(err);
  }
};

export const AddNewCat = async (req, res, next) => {
  try {
    const shelterId = req.user.id;
    const { name, age, gender, temperament, description, breedId } = req.body;

    let photoUrlFromCloud = null;

    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(req.file.path);
      photoUrlFromCloud = uploadResult.secure_url;
      await fs.unlink(req.file.path);
    }

    // ตรวจสอบว่า shelterId มีจริง และ role เป็น SHELTER
    const user = await prisma.user.findUnique({
      where: { id: Number(shelterId) },
    });

    if (!user || user.role !== "SHELTER") {
      return res
        .status(403)
        .json({ message: "Only SHELTER users can add cats" });
    }

    const newCatData = {
      name,
      age,
      gender,
      temperament,
      description,
      photoURL: photoUrlFromCloud,
      user: { connect: { id: shelterId } },
      breed: { connect: { id: Number(breedId) } },
    };

    const rs = await prisma.cat.create({ data: newCatData });

    res.status(201).json({
      message: "Add New Cat Successful",
      result: rs,
    });
  } catch (err) {
    next(err);
  }
};

export const updateCatDetails = async (req, res, next) => {
  try {
    const shelterId = req.user.id;
    const { id } = req.params;
    const { name, age, gender, temperament, description, breedId } = req.body;

    const updateData = {
      name,
      age,
      gender,
      temperament,
      description,
      breed: { connect: { id: Number(breedId) } },
    };

    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(req.file.path);
      updateData.photoURL = uploadResult.secure_url;
      await fs.unlink(req.file.path);
    }

    const cat = await prisma.cat.update({
      where: {
        id: Number(id),
        // ป้องกันไม่ให้ shelter หนึ่ง แก้ไขข้อมูลของอีก shelter หนึ่ง
        userId: shelterId,
      },
      data: updateData,
    });

    res.json({ message: `Updated Detail ${cat.name}`, result: cat });
  } catch (err) {
    next(err);
  }
};

export const deleteCat = async (req, res, next) => {
  try {
    const { id } = req.params;
    const cat = await prisma.cat.delete({
      where: {
        id: Number(id),
      },
    });

    res.json({ message: "Delete Cat Success" });
  } catch (err) {
    next(err);
  }
};

export const getCatById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cat = await prisma.cat.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        // ดึงข้อมูล breed มาด้วย เพื่อจะได้แสดงชื่อสายพันธุ์
        breed: true,
        medicalRecords: true,
      },
    });

    if (!cat) {
      return res.status(404).json({ message: "Cat not found" });
    }

    res.json({ cat });
  } catch (err) {
    next(err);
  }
};
