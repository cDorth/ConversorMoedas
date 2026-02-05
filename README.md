# 💱 Conversor de Moedas

Aplicação full-stack para conversão de moedas com autenticação, sistema de favoritos e interface moderna.

## 📋 Características

✅ **Autenticação completa** com login e senha  
✅ **Senhas seguras** (hash com bcrypt)  
✅ **JWT tokens** para sessão segura  
✅ **Cotações em tempo real** via exchangerate.host (com cache inteligente)  
✅ **Sistema de favoritos** com persistência por usuário  
✅ **Interface moderna** (Glassmorphism), responsiva e com ícones SVG  
✅ **Resiliência a falhas**: Cache de API para evitar limites de requisição (429)

---

## 🚀 Como Rodar o Projeto

Você precisará de **dois terminais** abertos: um para o Backend e outro para o Frontend.

### Passo 1: Configurar e Rodar o Backend

No primeiro terminal:

1. Entre na pasta do backend:
   ```bash
   cd backend
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente:
   - Crie um arquivo chamado `.env` na pasta `backend`.
   - Cole o seguinte conteúdo (já inclui a chave da API necessária):
     ```env
     PORT=5000
     JWT_SECRET=chave_secreta_segura
     API_TOKEN=c8f360debbfcc8c69cbd0b7c3af357bc
     ```

4. Inicie o servidor:
   ```bash
   npm start
   ```
   *O backend rodará em http://localhost:5000*

### Passo 2: Rodar o Frontend

No segundo terminal:

1. Entre na pasta do frontend:
   ```bash
   cd frontend
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Inicie a aplicação:
   ```bash
   npm run dev
   ```
   *O frontend rodará em http://localhost:5173*

---

## 🔐 Credenciais de Teste

O sistema vem com dois usuários de teste pré-configurados:

| Usuário | Email | Senha |
|---------|-------|-------|
| **Admin 1** | `admin@teste.com` | `123456` |
| **Admin 2** | `admin2@teste.com` | `123456` |

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** & **Express**: Servidor e API REST
- **SQLite**: Banco de dados leve e sem configuração complexa
- **Axios**: Requisições HTTP (com cache em memória para a API de cotações)
- **JWT & Bcrypt**: Segurança e Autenticação

### Frontend
- **React 18**: Biblioteca de UI
- **Vite**: Build tool super rápido
- **CSS3 Moderno**: Variáveis, Flexbox, Grid e gradientes (sem frameworks pesados)
- **React Router**: Navegação SPA

