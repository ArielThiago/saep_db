const express = require("express");
const db = require("../config/database");
const router = express.Router();

// Middleware de autenticação
function verificarAutenticacao(req, res, next) {
  // Verificar sessão do Professor (coerente com auth.js)
  if (!req.session || !req.session.Professor) {
    return res.status(401).json({ error: "Não autorizado" });
  }
  next();
}

// Rota: Listar todas as disciplinas
router.get("/", verificarAutenticacao, (req, res) => {
  // Query SQL: SELECT * FROM Disciplina
  db.query("SELECT * FROM Disciplina", (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Erro ao buscar disciplinas" });
    }
    res.json(results);
  });
});

// Rota: Buscar disciplinas
router.get("/buscar", verificarAutenticacao, (req, res) => {
  const termo = req.query.termo;
  // Query SQL: SELECT * FROM Disciplina WHERE Nome_Disciplina LIKE ? OR Carga_Horaria LIKE ?
    const termoBusca = `%${termo}%`;
    db.query(
      "SELECT * FROM Disciplina WHERE Nome_Disciplina LIKE ? OR Carga_Horaria LIKE ?",
      [termoBusca, termoBusca],
      (err, results) => {
        if (err) {
          return res.status(500).json({ error: "Erro ao buscar disciplinas" });
        }
        res.json(results);
      }
    );
});

// Rota: Criar disciplina
router.post("/", verificarAutenticacao, (req, res) => {
  const {
    Nome_Disciplina,
    Carga_Horaria,
  } = req.body;

  // Validação: verificar campos obrigatórios
    if (!Nome_Disciplina || !Carga_Horaria == null) {
      return res.status(400).json({ error: "Campos obrigatórios faltando" });
    }

  // Query SQL: INSERT INTO disciplina (...)
    const sql = "INSERT INTO Disciplina (Nome_Disciplina, Carga_Horaria) VALUES (?, ?)";
    const values = [Nome_Disciplina, Carga_Horaria];
    db.query(sql, values, (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Erro ao criar disciplina" });
      }
      res.status(201).json({ message: "Disciplina criada com sucesso", ID_Disciplina: result.insertId });
    });
});

// Rota: Atualizar disciplina
router.put("/:id", verificarAutenticacao, (req, res) => {
    const id = req.params.id;
    const { Nome_Disciplina, Carga_Horaria } = req.body;
    // Validação: verificar campos obrigatórios
    if (!Nome_Disciplina || Carga_Horaria == null || Carga_Horaria === '') {
      return res.status(400).json({ error: "Campos obrigatórios faltando" });
    }
    // Query SQL: UPDATE Disciplina SET ... WHERE ID_Disciplina = ?
    const sql = "UPDATE Disciplina SET Nome_Disciplina = ?, Carga_Horaria = ? WHERE ID_Disciplina = ?";
    const values = [Nome_Disciplina, Carga_Horaria, id];
    db.query(sql, values, (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Erro ao atualizar disciplina" });
      }
      res.json({ message: "Disciplina atualizada com sucesso" });
    });

});

// Rota: Deletar disciplina
router.delete("/:id", verificarAutenticacao, (req, res) => {
  // Pegar id dos params
    const id = req.params.id;
  // Query SQL: DELETE FROM Disciplina WHERE ID_Disciplina = ?
  const sql = "DELETE FROM Disciplina WHERE ID_Disciplina = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Erro ao deletar Disciplina" });
    }
    res.json({ message: "Disciplina deletada com sucesso" });
  });
});

module.exports = router;