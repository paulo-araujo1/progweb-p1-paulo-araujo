import { db } from "../db.js";

export const locatarioModel = {
  listar() {
    return db.prepare("SELECT * FROM locatarios ORDER BY id").all();
  },

  buscarPorId(id) {
    return db.prepare("SELECT * FROM locatarios WHERE id = ?").get(Number(id)) ?? null;
  },

  existeDocumento(documento, ignorarId = null) {
    const linha = ignorarId === null
      ? db.prepare("SELECT 1 FROM locatarios WHERE documento = ?").get(documento)
      : db.prepare("SELECT 1 FROM locatarios WHERE documento = ? AND id <> ?").get(documento, Number(ignorarId));
    return linha !== undefined;
  },

  inserir({ nome, documento, email, telefone }) {
    const resultado = db.prepare(`
      INSERT INTO locatarios (nome, documento, email, telefone)
      VALUES (?, ?, ?, ?)
    `).run(nome, documento, email ?? null, telefone ?? null);
    return this.buscarPorId(Number(resultado.lastInsertRowid));
  },

  atualizar(id, dados) {
    const atual = this.buscarPorId(id);
    if (!atual) return null;
    const novo = { ...atual, ...dados };
    db.prepare(`
      UPDATE locatarios
      SET nome = ?, documento = ?, email = ?, telefone = ?
      WHERE id = ?
    `).run(novo.nome, novo.documento, novo.email ?? null, novo.telefone ?? null, Number(id));
    return this.buscarPorId(id);
  },

  remover(id) {
    const resultado = db.prepare("DELETE FROM locatarios WHERE id = ?").run(Number(id));
    return resultado.changes > 0;
  }
};
