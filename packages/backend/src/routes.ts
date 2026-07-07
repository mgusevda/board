import { Router } from "express";
import { authPrivateRoutes, authPublicRoutes } from "./modules/auth/auth.routes";
import { epicRoutes } from "./modules/epics/epic.routes";
import { teamRoutes } from "./modules/teams/team.routes";
import { ticketRoutes } from "./modules/tickets/ticket.routes";
import { requireAuth } from "./middleware/requireAuth";

export const routes = Router();

routes.get("/health", (_req, res) => res.json({ status: "ok" }));
routes.use("/auth", authPublicRoutes);

routes.use(requireAuth);

routes.use("/auth", authPrivateRoutes);
routes.use("/teams", teamRoutes);
routes.use("/epics", epicRoutes);
routes.use("/tickets", ticketRoutes);
