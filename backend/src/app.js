import express from 'express';
import cors from 'cors';      
import anuncianteRouter from './routes/anunciante.js';
import veiculoRouter from './routes/veiculo.js';
import locatariosRouter from "./routes/locatarios.js";
import locacoesRouter from "./routes/locacoes.js";
import { logger } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// --- Middleware global (antes das rotas) ---
app.use(cors({                                // ← novo
  origin: ['http://localhost:5500', 'http://127.0.0.1:5500'],
}));
app.use(express.json());
app.use(logger);

// Health check
app.get('/', (req, res) => {
  res.json({
    api: 'VemDeCar API',
    versao: '1.0.0',
    rotas: ["/anunciantes", "/veiculos", "/locatarios", "/locacoes"]
  });
});

// Rotas
app.use('/anunciantes', anuncianteRouter);
app.use('/veiculos', veiculoRouter);
app.use("/locatarios", locatariosRouter);
app.use("/locacoes", locacoesRouter);


// Rota não encontrada
app.use((req, res) => {
  res.status(404).json({
    erro: `Rota ${req.method} ${req.url} não existe`
  });
});

// Tratamento de erros
app.use(errorHandler);

export default app;