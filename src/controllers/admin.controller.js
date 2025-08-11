import prisma from "../config/prisma.config.js";

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      omit: {
        password: true,
      },
    });

    res.json({
      message: "This is All Users",
      result: users,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllApplications = async (req, res, next) => {
  try {
    const application = await prisma.applicationRecord.findMany({
      include: {
        user: true,
        cat: true,
      },
      // orderBy: {
      //   id: "desc", 
      // },
    });

    res.json({
      message: "This is All Applications",
      result: application,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllAdoptions = async (req, res, next) => {
  try {
    const adoption = await prisma.adoptByUser.findMany({
      // orderBy: {
      //   adoptionDate: "desc",
      // },
      include: {
        user: true,
        cat: true,
      },
    });

    res.json({
      message: "This is All Adoptions",
      result: adoption,
    });
  } catch (err) {
    next(err);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const application = await prisma.applicationRecord.findFirst({
      where: {
        id: Number(id),
      },
    });

    res.json({ result: application });
  } catch (err) {
    next(err);
  }
};

export const updateApplications = async (req, res, next) => {
  try {
    const { id } = id.params;
    const { livingSituation, petExperience, status } = req.body;
  } catch (err) {
    next(err);
  }
};

export const finalizeAdoption = async (req, res, next) => {
  const { id: applicationId } = req.params;

  try {
    // ดึงข้อมูลที่จำเป็นจาก application record
    const application = await prisma.applicationRecord.findUnique({
      where: { id: Number(applicationId) },
    });

    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }

    const { userId, catId } = application;

    // ตรวจสอบว่าแมวตัวนี้ถูกรับเลี้ยงไปแล้วหรือยัง
    const existingAdoption = await prisma.adoptByUser.findUnique({
      where: { catId: catId },
    });

    if (existingAdoption) {
      return res
        .status(409)
        .json({ error: "This cat has already been adopted" });
    }

    // ใช้ $transaction เพื่อให้แน่ใจว่าทุกอย่างสำเร็จพร้อมกันทั้งหมด
    // ถ้ามีขั้นตอนไหนผิดพลาด ทุกอย่างจะย้อนกลับ (rollback)
    const result = await prisma.$transaction(async (tx) => {
      // 1. สร้าง record การรับเลี้ยง
      const newAdoption = await tx.adoptByUser.create({
        data: {
          userId: userId,
          catId: catId,
          adoptionTerms: "Standard adoption terms apply.", // สามารถรับมาจาก req.body เพิ่มเติมได้
          adminNotes: `Adopted via application #${applicationId}`,
        },
      });

      // 2. อัปเดตสถานะแมวเป็น ADOPTED
      const updatedCat = await tx.cat.update({
        where: { id: catId },
        data: { status: "ADOPTED" },
      });

      // 3. อัปเดตสถานะใบสมัครเป็น APPROVED
      const updatedApplication = await tx.applicationRecord.update({
        where: { id: Number(applicationId) },
        data: { status: "APPROVED" },
      });

      return { newAdoption, updatedCat, updatedApplication };
    });

    res
      .status(201)
      .json({ message: "Adoption finalized successfully", result });
  } catch (err) {
    next(err);
  }
};
