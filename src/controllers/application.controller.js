import prisma from "../config/prisma.config.js";

export const createApplication = async (req, res, next) => {
  try {
    const { catId, ...formData } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    // ตรวจสอบว่า catId ถูกส่งมาหรือไม่
    if (!catId) {
      return res.status(400).json({ error: "Cat ID is required" });
    }

    // ตรวจสอบว่า user คนนี้เคยสมัครรับแมวตัวนี้หรือยัง
    const existingApplication = await prisma.applicationRecord.findFirst({
      where: {
        userId,
        catId: Number(catId),
      },
    });

    if (existingApplication) {
      return res
        .status(409)
        .json({ error: "You have already applied to adopt this cat" });
    }

    const newApplication = {
      ...formData,
      user: { connect: { id: userId } }, // ใช้ userId ที่ได้จาก req.user โดยตรง
      cat: { connect: { id: Number(catId) } },
    };

    const rs = await prisma.applicationRecord.create({ data: newApplication });

    res.status(201).json({
      message: "Create Application Success",
      result: rs,
    });
  } catch (err) {
    next(err);
  }
};
