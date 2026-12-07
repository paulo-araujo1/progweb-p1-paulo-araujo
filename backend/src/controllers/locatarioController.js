import { locatarioService } from "../services/locatarioService.js";

export const locatarioController = {
  listar(req, res) {
    res.json(locatarioService.listar());
  },

  buscarPorId(req, res) {
    res.json(locatarioService.buscarPorId(Number(req.params.id)));
  },

  criar(req, res) {
    const novo = locatarioService.criar(req.body);
    res.status(201).json(novo);
  },

  atualizar(req, res) {
    res.json(locatarioService.atualizar(Number(req.params.id), req.body));
  },

  remover(req, res) {
    locatarioService.remover(Number(req.params.id));
    res.status(204).end();
  }
};
