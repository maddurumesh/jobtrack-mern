import express from "express";

import {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} from "../controllers/applicationController.js";

import {
  validateApplication,
} from "../middleware/validateApplication.js";

const router = express.Router();

router.get("/", getApplications);

router.post(
  "/",
  validateApplication({ partial: false }),
  createApplication
);

router.get("/:id", getApplicationById);

router.put(
  "/:id",
  validateApplication({ partial: true }),
  updateApplication
);

router.delete("/:id", deleteApplication);

export default router;
