import { Router } from "express";
import { locatarioController } from "../controllers/locatarioController.js";

const router = Router();

router.get("/", locatarioController.listar);
router.get("/:id", locatarioController.buscarPorId);
router.post("/", locatarioController.criar);
router.put("/:id", locatarioController.atualizar);
router.delete("/:id", locatarioController.remover);

export default router;
