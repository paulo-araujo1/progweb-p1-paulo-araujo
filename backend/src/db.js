import { DatabaseSync } from "node:sqlite";

// O banco e um arquivo. Se nao existir, o SQLite cria automaticamente.
const arquivo = process.env.DB_FILE ?? "banco.db";
export const db = new DatabaseSync(arquivo);

// Habilita a verificacao de chaves estrangeiras nesta conexao.
db.exec("PRAGMA foreign_keys = ON;");

// A tabela-pai (anunciantes) precisa existir antes da tabela-filha (veiculos).
db.exec(`
  CREATE TABLE IF NOT EXISTS anunciantes (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nome      TEXT NOT NULL,
    tipo      TEXT NOT NULL CHECK (tipo IN ('PESSOA_FISICA', 'EMPRESA')),
    documento TEXT NOT NULL UNIQUE,
    email     TEXT NOT NULL,
    telefone  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS veiculos (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    anunciante_id INTEGER NOT NULL REFERENCES anunciantes(id),
    marca         TEXT NOT NULL,
    modelo        TEXT NOT NULL,
    ano           INTEGER NOT NULL CHECK (ano >= 1886),
    placa         TEXT NOT NULL UNIQUE,
    valor_diaria  REAL NOT NULL CHECK (valor_diaria > 0),
    status        TEXT NOT NULL CHECK (status IN ('DISPONIVEL', 'INATIVO'))
  );
`);
