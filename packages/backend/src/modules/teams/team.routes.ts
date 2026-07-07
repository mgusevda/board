import { Router } from "express";
import { teamController } from "./team.controller";

export const teamRoutes = Router();

teamRoutes.get("/", teamController.list);
teamRoutes.post("/", teamController.create);
teamRoutes.patch("/:id", teamController.rename);
teamRoutes.delete("/:id", teamController.remove);
