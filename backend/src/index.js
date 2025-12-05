require('dotenv').config(); 

const express = require('express');
const app = express();
const port = process.env.API_PORT || 3000;

const authRoutes = require('./routes/authRoutes');
// 💡 NOVO: Importa as Rotas de Mídia
const mediaRoutes = require('./routes/mediaRoutes');
const cors = require('cors');
const libraryRoutes = require('./routes/libraryRoutes'); // Importa as rotas da biblioteca

app.use(express.json()); 

// Middleware CORS
app.use(cors());

// Rotas de Autenticação
app.use('/api/auth', authRoutes);

// Rotas da Biblioteca (Adicionar, buscar, etc.)
app.use('/api/library', libraryRoutes);

// 💡 NOVO: Rotas de Mídia
app.use('/api/media', mediaRoutes);

app.get('/', (req, res) => {
    res.send('API do MediaBook está rodando!');
});

// Inicia o servidor
app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});