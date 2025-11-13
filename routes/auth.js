const express = require("express");
const db = require("../config/database");

const router = express.Router();

// Login
router.post("/login", (req, res) => {
  const { CPF, Senha_Hash } = req.body;

  // 1. Validar se CPF e Senha_Hash foram fornecidos
  if (!CPF|| !Senha_Hash) {
    return res.status(400).json({ erro: "CPF e Senha_Hash são obrigatórios" });
  }

  // 2. Buscar funcionário no banco
  db.query(
    "SELECT * FROM Professor WHERE CPF = ?",
    [CPF],
    (err, results) => {
      if (err) {
        console.error("Erro ao consultar o banco de dados:", err);
        return res.status(500).json({ erro: "Erro interno do servidor" });
      }

      // 3. Verificar se encontrou funcionário
      if (results.length === 0) {
        return res.status(404).json({ erro: "Funcionário não encontrado" });
      }

  const Professor = results[0];

      // 4. Comparar Senha_Hash
      if (Professor.Senha_Hash !== Senha_Hash) {
        return res.status(401).json({ erro: "Senha incorreta" });
      }

      // 5. Criar sessão
      // Mapear campos conforme colunas do banco (ID_Professor, Nome, CPF)
      req.session.Professor = {
        id: Professor.ID_Professor || Professor.id,
        nome: Professor.Nome || Professor.nome,
        CPF: Professor.CPF,
      };

      return res.status(200).json({
        mensagem: "Login bem-sucedido",
        Professor: req.session.Professor,
      });
    }
  );
});

// Logout
router.post("/logout", (req, res) => {
  if (!req.session.Professor) {
    return res.status(400).json({ erro: "Nenhum funcionário logado" });
  }

  req.session.destroy((err) => {
    if (err) {
      console.error("Erro ao destruir a sessão:", err);
      return res.status(500).json({ erro: "Erro interno do servidor" });
    }

    return res.status(200).json({ mensagem: "Logout bem-sucedido" });
  });
});

// Verificação de Sessão
router.get("/sessao", (req, res) => {
  if (req.session.Professor) {
    return res.status(200).json({ Professor: req.session.Professor });
  }
  return res.status(401).json({ erro: "Nenhum funcionário logado" });
});

module.exports = router;
