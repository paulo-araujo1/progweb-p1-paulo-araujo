import { DatabaseSync } from "node:sqlite";

// O banco e um arquivo. Se nao existir, o SQLite cria automaticamente.
const arquivo = process.env.DB_FILE ?? "banco.db";
export const db = new DatabaseSync(arquivo);

// O SQLite inicia com a verificacao de chaves estrangeiras desligada.
// Por isso, precisamos habilita-la em cada conexao.
db.exec("PRAGMA foreign_keys = ON;");

// As tabelas-pai sao criadas antes das tabelas-filhas.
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
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    anunciante_id INTEGER NOT NULL REFERENCES anunciantes(id),
    marca        TEXT NOT NULL,
    modelo       TEXT NOT NULL,
    ano          INTEGER NOT NULL,
    placa        TEXT NOT NULL UNIQUE,
    valor_diaria REAL NOT NULL CHECK (valor_diaria > 0),
    status       TEXT NOT NULL CHECK (status IN ('DISPONIVEL', 'INATIVO'))
  );

  CREATE TABLE IF NOT EXISTS locatarios (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nome      TEXT NOT NULL,
    documento TEXT NOT NULL UNIQUE,
    email     TEXT NOT NULL,
    telefone  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS locacoes (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    veiculo_id   INTEGER NOT NULL REFERENCES veiculos(id),
    locatario_id INTEGER NOT NULL REFERENCES locatarios(id),
    data_inicio  TEXT NOT NULL,
    data_fim     TEXT NOT NULL,
    valor_total  REAL NOT NULL CHECK (valor_total >= 0),
    status       TEXT NOT NULL CHECK (status IN ('ATIVA', 'CANCELADA'))
  );
`);