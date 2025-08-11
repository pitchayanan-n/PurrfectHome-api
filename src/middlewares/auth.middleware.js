import createError from "../utils/create-error.util.js";
import jwt from "jsonwebtoken";

export const authenticateCheck = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    if (!authorization || !authorization.startsWith("Bearer")) {
      createError(401, "Unauthorized: Missing or invalid token format");
    }

    const token = authorization.split(" ")[1];
    console.log("TOKEN", token);
    if (!token) {
      createError(401, "Unauthorized!!");
    }

    jwt.verify(token, process.env.JWT_SECRET, (error, decode) => {
      if (error) {
        if (error.name === "TokenExpiredError") {
          return res.status(401).json({ error: "Token has expired!" });
        }
        return res.status(401).json({ error: "Token is Invalid!!!" });
      }
      console.log("Decoded token:", decode);
      req.user = decode;
      next();
    });
  } catch (err) {
    next(err);
  }
};

export const isShelter = (req, res, next) => {
  // เรามั่นใจว่า req.user มีอยู่แล้วเพราะ authenticateCheck ทำงานไปก่อนหน้า
  if (req.user && req.user.role === "SHELTER") {
    next(); // <-- ถ้าเป็น SHELTER ให้ผ่าน
  } else {
    // ถ้าไม่มี role หรือ role ไม่ใช่ SHELTER
    res.status(403).json({ error: "Forbidden: Access denied" });
  }
};
