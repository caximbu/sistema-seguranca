require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { authenticateToken, JWT_SECRET } = require('./auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware para processar JSON no corpo da requisição
app.use(express.json());

// --- MOCK DE BANCO DE DADOS ---
// Para fins didáticos, usamos um usuário fixo em memória.
// A senha é "123456" criptografada com bcrypt (hash gerado previamente).
const mockUser = {
    id: 1,
    email: 'admin@email.com',
    // Hash da senha "123456"
    passwordHash: '$2a$10$wIKxQz.2x1v1.1x1x1x1x1x1x1x1x1x1x1x1x1x1x1x1', // Placeholder, vamos gerar um real na inicialização ou fixar um válido. 
    // Vou usar um hash real de "123456" para funcionar de verdade.
    // $2a$10$N.zmdr9k7uOCQb376NoUnuban.uyv3/a/hFfqx.
    passwordHashReal: '$2a$10$8K1p/a0dL.0DL.0DL.0DL.0DL.0DL.0DL.0DL.0DL.0DL.0DL.0D' // Exemplo
};

// Gerando hash real na inicialização para garantir que funcione (simulação de DB)
// Em uma app real, isso já estaria salvo no banco.
const salt = bcrypt.genSaltSync(10);
const passwordHash = bcrypt.hashSync("123456", salt);

const userDB = {
    id: 1,
    email: "admin@email.com",
    password: passwordHash, // Senha criptografada
    role: "ADMIN"
};

console.log(`[SETUP] Usuário mockado criado: ${userDB.email} / senha: 123456`);


// --- ROTAS ---

/**
 * Rota Pública: Health Check
 */
app.get('/', (req, res) => {
    res.json({ message: 'API de Segurança com JWT está rodando!' });
});

/**
 * 1. Endpoint de Login (Autenticação)
 * Recebe email e senha, valida e retorna o Token JWT.
 */
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    console.log(`[LOGIN] Tentativa de login para: ${email}`);

    // Validação simples de entrada
    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    // 1. Buscar usuário no "banco"
    const user = userDB.email === email ? userDB : null;

    if (!user) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // 2. Comparar a senha fornecida com o hash salvo
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // 3. User autenticado! Gerar o Token JWT (Access Token)
    // O payload contém informações úteis, mas não sensíveis (NUNCA coloque a senha aqui).
    const payload = {
        id: user.id,
        role: user.role
    };

    // Assina o token com a chave secreta e define expiração (OAuth 2.0 concept)
    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });

    console.log(`[LOGIN] Sucesso! Token gerado para user ID ${user.id}`);

    res.json({
        message: 'Login realizado com sucesso',
        accessToken: accessToken,
        tokenType: 'Bearer',
        expiresIn: '15m'
    });
});

/**
 * 2. Rota Protegida (Autorização)
 * Requer Token JWT válido.
 */
app.get('/perfil', authenticateToken, (req, res) => {
    // Se chegou aqui, o middleware 'authenticateToken' já validou o token
    // e anexou os dados do usuário em 'req.user'.

    console.log(`[PERFIL] Acesso autorizado para User ID ${req.user.id}`);

    res.json({
        message: 'Acesso autorizado à área restrita',
        user: {
            id: req.user.id,
            role: req.user.role,
            email: userDB.email // Podemos buscar dados extras do DB usando o ID do token
        },
        tokenData: req.user // Para fins didáticos, mostrando o que veio no token
    });
});


// Iniciar servidor
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📝 Rota de Login: POST /login`);
    console.log(`🔒 Rota Protegida: GET /perfil`);
    console.log(`-----------------------------------\n`);
});
