import { Router } from "express";
import { commentController } from "../comments/comment.controller";
import { ticketController } from "./ticket.controller";

export const ticketRoutes = Router();

ticketRoutes.get("/", ticketController.list);
ticketRoutes.get("/:id", ticketController.get);
ticketRoutes.post("/", ticketController.create);
ticketRoutes.patch("/:id", ticketController.update);
ticketRoutes.delete("/:id", ticketController.remove);

ticketRoutes.get("/:id/comments", commentController.list);
ticketRoutes.post("/:id/comments", commentController.create);
