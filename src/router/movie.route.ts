import express from "express";
import { movieController } from "../controllers";

export const router = express.Router();

router.get("/", movieController.getAll);

router.get("/:id", movieController.getOne);

router.put("/:id", movieController.update);

router.post("/", movieController.create);

router.delete("/:id", movieController.delete);

router.post("/:id/comments", movieController.addComment);