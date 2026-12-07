import { locacaoService } from "../services/locacaoService.js";

export const locacaoController = {
  listar(req, res) {
    const veiculoId =
      req.query.veiculoId === undefined ? undefined : Number(req.query.veiculoId);
    const locatarioId =
      req.query.locatarioId === undefined ? undefined : Number(req.query.locatarioId);

    res.json(locacaoService.listar(veiculoId, locatarioId));
  },

  buscarPorId(req, res) {
    res.json(locacaoService.buscarPorId(Number(req.params.id)));
  },

  criar(req, res) {
    const nova = locacaoService.solicitar(req.body);
    res.status(201).json(nova);
  },

  cancelar(req, res) {
    res.json(locacaoService.cancelar(Number(req.params.id)));
  }
};
