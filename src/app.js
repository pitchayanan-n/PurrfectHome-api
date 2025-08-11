import express from "express";
import authRoute from "./routes/auth.route.js";
import notFoundMiddleware from "./middlewares/not-found.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import cors from "cors";
import shelterRoute from "./routes/shelter.route.js";
import adopterRoute from "./routes/adopter.route.js";
import adminRoute from "./routes/admin.route.js";
import breedRoute from "./routes/breed.route.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

app.use("/api/auth", authRoute);
app.use("/api/shelter", shelterRoute);
app.use("/api", adopterRoute);
app.use("/api/admin", adminRoute);
app.use("/api/breeds", breedRoute);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
