const jwt = require('jsonwebtoken');

// Chave secreta para assinar o token (em produção, use variáveis de ambiente!)
const JWT_SECRET = process.env.JWT_SECRET || 'minha_chave_secreta_super_segura';

/**
 * Middleware de Autenticação
 * Verifica se a requisição possui um token válido no header Authorization.
 */
function authenticateToken(req, res, next) {
    // 1. Ler o header Authorization
    // O formato esperado é: "Bearer <token>"
    const authHeader = req.headers['authorization'];

    // Se não houver header, ou se não estiver no formato correto
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            error: 'Acesso negado',
            message: 'Token não fornecido. Faça login para obter um token.'
        });
    }

    // 2. Verificar a validade do token
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                error: 'Acesso proibido',
                message: 'Token inválido ou expirado.'
            });
        }

        // 3. Sucesso: Anexar os dados do usuário à requisição
        req.user = user;

        // Passar para o próximo middleware ou rota
        next();
    });
}

module.exports = { authenticateToken, JWT_SECRET };
