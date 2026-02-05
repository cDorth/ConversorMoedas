require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database');

const authRoutes = require('./routes/auth');
const ratesRoutes = require('./routes/rates');
const favoritesRoutes = require('./routes/favorites');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: 'http://localhost:5173', // Vite default port
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.get('/', (req, res) => {
  res.json({ message: 'Conversor de Moedas API - v1.0.0', status: 'online' });
});

app.use('/api/auth', authRoutes);
app.use('/api/rates', ratesRoutes);
app.use('/api/favorites', favoritesRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.listen(PORT, () => {
  console.log(`\n Servidor rodando na porta ${PORT}`);
  console.log(` API disponível em: http://localhost:${PORT}`);
  console.log(`\n Usuário de teste:`);
  console.log(`   Email: admin@teste.com`);
  console.log(`   Senha: 123456\n`);
});

process.on('SIGINT', () => {
  console.log('\n\n🛑 Encerrando servidor...');
  db.close((err) => {
    if (err) {
      console.error('Erro ao fechar banco de dados:', err);
    } else {
      console.log('Banco de dados fechado');
    }
    process.exit(0);
  });
});
