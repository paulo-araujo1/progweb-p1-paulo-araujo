import { db } from "../db.js";

// A API continua usando camelCase, embora o banco use snake_case.
const COLUNAS = `id, veiculo_id AS veiculoId, locatario_id AS locatarioId,
  data_inicio AS dataInicio, data_fim AS dataFim,
  valor_total AS valorTotal, status`;

export const locacaoModel = {
  listar() {
    return db.prepare(`SELECT ${COLUNAS} FROM locacoes ORDER BY id`).all();
  },

  listarPorVeiculo(veiculoId) {
    return db.prepare(`SELECT ${COLUNAS} FROM locacoes WHERE veiculo_id = ? ORDER BY id`)
      .all(Number(veiculoId));
  },

  listarPorLocatario(locatarioId) {
    return db.prepare(`SELECT ${COLUNAS} FROM locacoes WHERE locatario_id = ? ORDER BY id`)
      .all(Number(locatarioId));
  },

    // Verifica se existe alguma locação vinculada ao veículo.
  existePorVeiculo(veiculoId) {
    const linha = db.prepare(`
      SELECT 1 FROM locacoes
      WHERE veiculo_id = ?
      LIMIT 1
    `).get(Number(veiculoId));

    return linha !== undefined;
  },

   // Verifica se existe alguma locação vinculada ao locatário.
  existePorLocatario(locatarioId) {
    const linha = db.prepare(`
      SELECT 1 FROM locacoes
      WHERE locatario_id = ?
      LIMIT 1
    `).get(Number(locatarioId));

    return linha !== undefined;
  },

  buscarPorId(id) {
    return db.prepare(`SELECT ${COLUNAS} FROM locacoes WHERE id = ?`).get(Number(id)) ?? null;
  },

  inserir({ veiculoId, locatarioId, dataInicio, dataFim, valorTotal }) {
    const resultado = db.prepare(`
      INSERT INTO locacoes
        (veiculo_id, locatario_id, data_inicio, data_fim, valor_total, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(Number(veiculoId), Number(locatarioId), dataInicio, dataFim, Number(valorTotal), "ATIVA");
    return this.buscarPorId(Number(resultado.lastInsertRowid));
  },

  cancelar(id) {
    const resultado = db.prepare("UPDATE locacoes SET status = ? WHERE id = ?")
      .run("CANCELADA", Number(id));
    if (resultado.changes === 0) return null;
    return this.buscarPorId(id);
  }
};
