import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { routes } from "./routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use("/api", routes);

app.listen(env.port, () => {
  console.log(`Backend listening on port ${env.port}`);
});
