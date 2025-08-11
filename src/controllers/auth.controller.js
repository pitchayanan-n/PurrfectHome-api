import prisma from "../config/prisma.config.js";
import createError from "../utils/create-error.util.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function registerUser(req, res, next) {
  try {
    const { firstName, lastName, email, phoneNumber, password, address } =
      req.body;
    // หาว่ามี user นี้แล้วหรือยัง
    if (email) {
      const foundUserEmail = await prisma.user.findUnique({
        where: { email: email },
      });
      if (foundUserEmail) {
        createError(
          409,
          `Email: ${foundUserEmail.email} have already registered`
        );
      }
    }
    // เตรียมข้อมูล new user + hash password
    const newUser = {
      email,
      phoneNumber,
      password: await bcrypt.hash(password, 10),
      firstName,
      lastName,
      address,
    };
    // สร้าง new user ใน database
    const result = await prisma.user.create({ data: newUser });
    res.json({ message: `Register successful`, result });
  } catch (err) {
    next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findFirst({
      where: {
        email: email,
      },
    });
    console.log(user);
    if (!user) {
      createError(400, "Email or Password is invalid!!");
    }

    const checkPassword = bcrypt.compareSync(password, user.password);
    if (!checkPassword) {
      createError(400, "Email or Password is invalid!!");
    }

    const payload = {
      id: user.id,
      role: user.role,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "15d",
    });

    res.json({
      message: `Welcome back ${user.firstName}`,
      payload: payload,
      token: token,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const { id } = req.user;
    const user = await prisma.user.findFirst({
      where: {
        id: Number(id),
      },
      omit: {
        password: true,
      },
    });

    res.json({ result: user });
  } catch (err) {
    next(err);
  }
}
