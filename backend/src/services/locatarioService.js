import { locatarioModel } from "../models/locatarioModel.js";
import { locacaoModel } from "../models/locacaoModel.js";
import { erro } from "../utils/erro.js";

function validarDados({ nome, documento, email, telefone } = {}) {
  if (!nome || !documento || !email || !telefone) {
    throw erro(
      400,
      'Campos "nome", "documento", "email" e "telefone" são obrigatórios'
    );
  }
}

export const locatarioService = {
  listar() {
    return locatarioModel.listar();
  },

  buscarPorId(id) {
    const locatario = locatarioModel.buscarPorId(id);
    if (!locatario) throw erro(404, "Locatário não encontrado");
    return locatario;
  },

  criar({ nome, documento, email, telefone } = {}) {
    validarDados({ nome, documento, email, telefone });

    if (locatarioModel.existeDocumento(documento)) {
      throw erro(409, "Já existe um locatário cadastrado com este documento");
    }

    return locatarioModel.inserir({ nome, documento, email, telefone });
  },

  atualizar(id, dados = {}) {
    const atual = locatarioModel.buscarPorId(id);
    if (!atual) throw erro(404, "Locatário não encontrado");

    const dadosAtualizados = { ...atual, ...dados };
    validarDados(dadosAtualizados);

    if (locatarioModel.existeDocumento(dadosAtualizados.documento, id)) {
      throw erro(409, "Já existe um locatário cadastrado com este documento");
    }

    return locatarioModel.atualizar(id, dadosAtualizados);
  },

  remover(id) {
    if (!locatarioModel.buscarPorId(id)) throw erro(404, "Locatário não encontrado");
    if (locacaoModel.listarPorLocatario(id).length > 0) {
      throw erro(409, "Locatário possui locações registradas. Não é possível removê-lo.");
    }
    const removido = locatarioModel.remover(id);
    if (!removido) throw erro(404, "Locatário não encontrado");
  }
};
