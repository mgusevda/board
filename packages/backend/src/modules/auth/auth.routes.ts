import { Router } from "express";
import { authController } from "./auth.controller";

export const authPublicRoutes = Router();

authPublicRoutes.post("/signup", authController.signup);
authPublicRoutes.post("/login", authController.login);
authPublicRoutes.post("/verify-email", authController.verifyEmail);
authPublicRoutes.post("/resend-verification", authController.resendVerification);

export const authPrivateRoutes = Router();

authPrivateRoutes.post("/logout", authController.logout);
authPrivateRoutes.get("/me", authController.me);
