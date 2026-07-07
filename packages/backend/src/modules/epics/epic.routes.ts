import { Router } from "express";
import { epicController } from "./epic.controller";

export const epicRoutes = Router();

epicRoutes.get("/", epicController.list);
epicRoutes.post("/", epicController.create);
epicRoutes.patch("/:id", epicController.update);
epicRoutes.delete("/:id", epicController.remove);
