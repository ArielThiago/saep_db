const express = require("express");
const session = require("express-session");
const path = require("path");
const authRoutes = require("./routes/auth");
const app = express();
const PORT = process.env.PORT || 3000;

const cadastroRoutes = require("./routes/cadastro");
const lancamentoRoutes = require("./routes/lancamento");

// Configure os middlewares aqui

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure a sessão ANTES das rotas

app.use(

  session({
    secret: "chave-secreta-saep",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 },

  })

);

app.use("/api/cadastro", cadastroRoutes);
app.use("/api/lancamento", lancamentoRoutes);

// Servir arquivos estáticos

app.use(express.static(path.join(__dirname, "../frontend")));

// Registrar rotas

app.use('/api/auth', authRoutes);

// Iniciar servidor

const server = app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Porta ${PORT} já está em uso. Libere a porta ou defina outra via PORT env var.`);
  } else {
    console.error('Erro no servidor:', err);
  }
  process.exit(1);
});

// Rota get para servir a página de login
app.get("/", (req, res) => {

  res.sendFile(path.join(__dirname, "../frontend/login.html"));
});