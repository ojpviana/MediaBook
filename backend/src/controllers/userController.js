// backend/src/controllers/userController.js

// Importa a conexão com o banco. 
// Ajustamos o caminho para entrar na pasta config
const pool = require('../config/config'); 
const bcrypt = require('bcryptjs');

// --- FUNÇÃO DE REGISTRO ---
const registerUser = async (req, res) => {
    console.log("Tentando registrar usuário:", req.body.email); // Log para debug

    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Preencha todos os campos!' });
        }

        // 1. Verifica email (SQL Direto)
        const [users] = await pool.promise().query(
            'SELECT * FROM users WHERE email = ?', 
            [email]
        );

        if (users.length > 0) {
            return res.status(409).json({ message: 'Email já cadastrado.' });
        }

        // 2. Criptografa senha
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Insere no banco (SQL Direto)
        const [result] = await pool.promise().query(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        console.log("Usuário criado com ID:", result.insertId);

        res.status(201).json({ 
            message: 'Usuário registrado com sucesso!',
            userId: result.insertId
        });

    } catch (error) {
        console.error("Erro REAL no registro:", error); // Isso vai mostrar o erro certo no terminal
        res.status(500).json({ message: 'Erro interno ao registrar usuário.' });
    }
};

// --- FUNÇÃO DE LOGIN ---
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Busca usuário (SQL Direto)
        const [users] = await pool.promise().query(
            'SELECT * FROM users WHERE email = ?', 
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Email ou senha incorretos.' });
        }

        const user = users[0];

        console.log("Usuário encontrado no banco:", user);

        const match = await bcrypt.compare(password, user.password_hash);

        if (!match) {
            return res.status(401).json({ message: 'Email ou senha incorretos.' });
        }

        res.status(200).json({ 
            message: 'Login realizado com sucesso!',
            user: { id: user.id, username: user.username, email: user.email }
        });

    } catch (error) {
        console.error("Erro no Login:", error);
        res.status(500).json({ message: 'Erro interno ao fazer login.' });
    }
};

module.exports = { registerUser, loginUser };