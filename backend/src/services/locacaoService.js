import { locacaoModel } from "../models/locacaoModel.js";
import { veiculoModel } from "../models/veiculoModel.js";
import { locatarioModel } from "../models/locatarioModel.js";
import { erro } from "../utils/erro.js";

const STATUS_CANCELADA = "CANCELADA";
const MILISSEGUNDOS_POR_DIA = 24 * 60 * 60 * 1000;

function validarId(id, campo) {
  if (!Number.isInteger(id) || id <= 0) {
    throw erro(400, `O campo "${campo}" deve ser um número inteiro positivo`);
  }
}

function converterData(data, campo) {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw erro(400, `O campo "${campo}" deve estar no formato AAAA-MM-DD`);
  }

  const dataConvertida = new Date(`${data}T00:00:00.000Z`);
  if (
    Number.isNaN(dataConvertida.getTime()) ||
    dataConvertida.toISOString().slice(0, 10) !== data
  ) {
    throw erro(400, `O campo "${campo}" deve conter uma data válida`);
  }

  return dataConvertida;
}

function calcularDiarias(dataInicio, dataFim) {
  return (dataFim.getTime() - dataInicio.getTime()) / MILISSEGUNDOS_POR_DIA;
}

export const locacaoService = {
  listar(veiculoId, locatarioId) {
    if (veiculoId !== undefined) {
      validarId(veiculoId, "veiculoId");
      if (!veiculoModel.buscarPorId(veiculoId)) {
        throw erro(422, "O veículo informado não existe");
      }
    }

    if (locatarioId !== undefined) {
      validarId(locatarioId, "locatarioId");
      if (!locatarioModel.buscarPorId(locatarioId)) {
        throw erro(422, "O locatário informado não existe");
      }
    }

    let resultado = locacaoModel.listar();
    if (veiculoId !== undefined) {
      resultado = resultado.filter((locacao) => locacao.veiculoId === veiculoId);
    }
    if (locatarioId !== undefined) {
      resultado = resultado.filter((locacao) => locacao.locatarioId === locatarioId);
    }

    return resultado;
  },

  buscarPorId(id) {
    const locacao = locacaoModel.buscarPorId(id);
    if (!locacao) throw erro(404, "Locação não encontrada");
    return locacao;
  },

  verificarDisponibilidade(veiculoId, inicio, fim) {
    const locacoesDoVeiculo = locacaoModel.listarPorVeiculo(veiculoId);

    // Intervalos são tratados como [início, fim): uma locação pode começar
    // no mesmo dia em que a anterior termina.
    return !locacoesDoVeiculo.some((locacao) => {
      if (locacao.status === STATUS_CANCELADA) return false;

      const inicioExistente = new Date(`${locacao.dataInicio}T00:00:00.000Z`);
      const fimExistente = new Date(`${locacao.dataFim}T00:00:00.000Z`);

      return inicio < fimExistente && fim > inicioExistente;
    });
  },

  solicitar({ veiculoId, locatarioId, dataInicio, dataFim } = {}) {
    if (
      veiculoId === undefined ||
      locatarioId === undefined ||
      !dataInicio ||
      !dataFim
    ) {
      throw erro(
        400,
        'Campos "veiculoId", "locatarioId", "dataInicio" e "dataFim" são obrigatórios'
      );
    }

    const idVeiculo = Number(veiculoId);
    const idLocatario = Number(locatarioId);
    validarId(idVeiculo, "veiculoId");
    validarId(idLocatario, "locatarioId");

    const inicio = converterData(dataInicio, "dataInicio");
    const fim = converterData(dataFim, "dataFim");
    if (fim <= inicio) {
      throw erro(400, 'A "dataFim" deve ser posterior à "dataInicio"');
    }

    const veiculo = veiculoModel.buscarPorId(idVeiculo);
    if (!veiculo) throw erro(422, "O veículo informado não existe");

    if (!locatarioModel.buscarPorId(idLocatario)) {
      throw erro(422, "O locatário informado não existe");
    }

    if (veiculo.status !== "DISPONIVEL") {
      throw erro(409, "O veículo não está disponível para locação");
    }

    if (!this.verificarDisponibilidade(idVeiculo, inicio, fim)) {
      throw erro(409, "O veículo já possui uma locação para o período informado");
    }

    const quantidadeDiarias = calcularDiarias(inicio, fim);
    const valorTotal = Number((veiculo.valorDiaria * quantidadeDiarias).toFixed(2));

    return locacaoModel.inserir({
      veiculoId: idVeiculo,
      locatarioId: idLocatario,
      dataInicio,
      dataFim,
      valorTotal
    });
  },

  cancelar(id) {
    const atual = locacaoModel.buscarPorId(id);
    if (!atual) throw erro(404, "Locação não encontrada");
    if (atual.status === STATUS_CANCELADA) {
      throw erro(409, "Esta locação já foi cancelada");
    }

    return locacaoModel.cancelar(id);
  }
};
