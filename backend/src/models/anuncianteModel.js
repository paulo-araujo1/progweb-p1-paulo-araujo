import { db } from "../db.js";

// O contrato do model continua igual ao da etapa anterior.
// A diferença é que agora os dados são consultados e gravados no SQLite.
export const anuncianteModel = {
  listar() {
    return db.prepare(`
      SELECT id, nome, tipo, documento, email, telefone
      FROM anunciantes
      ORDER BY id
    `).all();
  },

  buscarPorId(id) {
    return db.prepare(`
      SELECT id, nome, tipo, documento, email, telefone
      FROM anunciantes
      WHERE id = ?
    `).get(Number(id)) ?? null;
  },

  existeDocumento(documento, ignorarId = null) {
    const linha = ignorarId === null
      ? db.prepare("SELECT 1 FROM anunciantes WHERE documento = ?").get(documento)
      : db.prepare("SELECT 1 FROM anunciantes WHERE documento = ? AND id <> ?")
          .get(documento, Number(ignorarId));

    return linha !== undefined;
  },

  inserir({ nome, tipo, documento, email, telefone }) {
    const resultado = db.prepare(`
      INSERT INTO anunciantes (nome, tipo, documento, email, telefone)
      VALUES (?, ?, ?, ?, ?)
    `).run(nome, tipo, documento, email, telefone);

    return this.buscarPorId(Number(resultado.lastInsertRowid));
  },

  atualizar(id, dados) {
    const atual = this.buscarPorId(id);
    if (!atual) return null;

    const novo = { ...atual, ...dados };
    db.prepare(`
      UPDATE anunciantes
      SET nome = ?, tipo = ?, documento = ?, email = ?, telefone = ?
      WHERE id = ?
    `).run(
      novo.nome,
      novo.tipo,
      novo.documento,
      novo.email,
      novo.telefone,
      Number(id)
    );

    return this.buscarPorId(id);
  },

  remover(id) {
    const resultado = db.prepare("DELETE FROM anunciantes WHERE id = ?")
      .run(Number(id));
    return resultado.changes > 0;
  }
};
