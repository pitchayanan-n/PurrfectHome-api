import { object, string, number, date, ref } from "yup";

const mobileRegex = /^[0-9]{10}$/;

export const registerSchema = object({
  firstName: string().required(),
  lastName: string().required(),
  password: string().min(4).required(),
  confirmPassword: string().oneOf(
    [ref("password")],
    "confirmPassword must match password"
  ),
  email: string().email(),
  phoneNumber: string().matches(mobileRegex),
  address: string().required(),
});

export const loginSchema = object({
  email: string().required(),
  password: string().required()
})

export const validate = (schema) => async (req, res, next) => {
  try {
    await schema.validate(req.body, { abortEarly: false });
    next();
  } catch (err) {
    const errMsg = err.errors.map((item) => item);
    const errTxt = errMsg.join(",");
    console.log(errTxt);
    const mergeErr = new Error(errTxt);
    next(mergeErr);
  }
};
