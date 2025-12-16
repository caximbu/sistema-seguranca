# Exemplo Prático: Segurança em APIs com JWT e OAuth 2.0

Este projeto é um exemplo didático para demonstrar como proteger uma API REST utilizando JSON Web Tokens (JWT).

## 🚀 Como fazer funcionar

### 1. Instalação
Certifique-se de ter o Node.js instalado.
No terminal, execute:

```bash
npm install
```

### 2. Rodar o Servidor
Inicie a API:

```bash
npm start
```
O servidor rodará em `http://localhost:3001`.

### 3. Testar
Você pode testar usando o Postman/Insomnia ou rodar o script de verificação incluído:

```bash
node verify_client.js
```

## 📂 Estrutura do Projeto

- **`index.js`**: Arquivo principal. Contém a criação do servidor, rota de LOGIN (pública) e rota PERFIL (protegida).
- **`auth.js`**: Middleware que verifica se o Token JWT é válido antes de permitir o acesso às rotas protegidas.
- **`verify_client.js`**: Script simples para testar o fluxo completo automaticamente.

## 🔑 Credenciais de Teste

- **Email**: `admin@email.com`
- **Senha**: `123456`

## 📚 Conceitos Abordados

- **Autenticação**: Verificar quem o usuário é (Login).
- **Autorização**: Verificar o que o usuário pode fazer (Middleware + JWT).
- **Stateless**: O servidor não guarda sessão; tudo está no token.
- **Segurança**: Senhas são hash (bcrypt) e tokens são assinados.

---
*Projeto criado para aula de Segurança em APIs.*
