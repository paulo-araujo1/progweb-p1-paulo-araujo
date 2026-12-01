import { db } from "../db.js";

// Traduz os nomes das colunas do SQLite (snake_case) para o JSON da API
// (camelCase), preservando o contrato usado pelo service e pelo frontend.
const COLUNAS = `
  id,
  anunciante_id AS anuncianteId,
  marca,
  modelo,
  ano,
  placa,
  valor_diaria AS valorDiaria,
  status
`;

export const veiculoModel = {
  listar() {
    return db.prepare(`
      SELECT ${COLUNAS}
      FROM veiculos
      ORDER BY id
    `).all();
  },

  listarPorAnunciante(anuncianteId) {
    return db.prepare(`
      SELECT ${COLUNAS}
      FROM veiculos
      WHERE anunciante_id = ?
      ORDER BY id
    `).all(Number(anuncianteId));
  },

  buscarPorId(id) {
    return db.prepare(`
      SELECT ${COLUNAS}
      FROM veiculos
      WHERE id = ?
    `).get(Number(id)) ?? null;
  },

  existePlaca(placa, ignorarId = null) {
    const placaNormalizada = placa.toUpperCase();
    const linha = ignorarId === null
      ? db.prepare("SELECT 1 FROM veiculos WHERE placa = ?")
          .get(placaNormalizada)
      : db.prepare("SELECT 1 FROM veiculos WHERE placa = ? AND id <> ?")
          .get(placaNormalizada, Number(ignorarId));

    return linha !== undefined;
  },

  inserir({ anuncianteId, marca, modelo, ano, placa, valorDiaria, status }) {
    const resultado = db.prepare(`
      INSERT INTO veiculos (
        anunciante_id, marca, modelo, ano, placa, valor_diaria, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      Number(anuncianteId),
      marca,
      modelo,
      Number(ano),
      placa.toUpperCase(),
      Number(valorDiaria),
      status ?? "DISPONIVEL"
    );

    return this.buscarPorId(Number(resultado.lastInsertRowid));
  },

  atualizar(id, dados) {
    const atual = this.buscarPorId(id);
    if (!atual) return null;

    const novo = { ...atual, ...dados };
    db.prepare(`
      UPDATE veiculos
      SET anunciante_id = ?, marca = ?, modelo = ?, ano = ?,
          placa = ?, valor_diaria = ?, status = ?
      WHERE id = ?
    `).run(
      Number(novo.anuncianteId),
      novo.marca,
      novo.modelo,
      Number(novo.ano),
      novo.placa.toUpperCase(),
      Number(novo.valorDiaria),
      novo.status,
      Number(id)
    );

    return this.buscarPorId(id);
  },

  remover(id) {
    const resultado = db.prepare("DELETE FROM veiculos WHERE id = ?")
      .run(Number(id));
    return resultado.changes > 0;
  }
};
