const express = require("express");
const db = require("../config/database");
const router = express.Router();

function verificarAutenticacao(req, res, next) {
    // Verificar sessão do Professor (coerente com auth.js)
    if (!req.session || !req.session.Professor) {
    return res.status(401).json({ error: "Não autorizado" });
  }
  next();
}

router.post("/lancamento", verificarAutenticacao, (req, res) => {
  let { ID_Aluno, ID_Disciplina, ID_Professor, Nota_Final, Data_Lancamento } = req.body;
  // Pegar id do professor logado na sessão
  const id_professor = req.session && req.session.Professor && req.session.Professor.id;

  // Converter tipos
  ID_Aluno = Number(ID_Aluno);
  ID_Disciplina = Number(ID_Disciplina);
  Nota_Final = Number(Nota_Final);

  // Se ID_Professor não foi enviado, usar o da sessão
  if (!ID_Professor) ID_Professor = id_professor;

  // 1. Validar campos obrigatórios
  // Se Data_Lancamento não for fornecida, usar data/hora atual (YYYY-MM-DD HH:MM:SS)
  if (!Data_Lancamento) {
    Data_Lancamento = new Date().toISOString().slice(0,19).replace('T',' ');
  }

  if (!ID_Aluno || !ID_Disciplina || !ID_Professor || Nota_Final == null) {
    return res.status(400).json({ error: "Campos obrigatórios faltando" });
  }

  // Trocar nota existentes e gerar mensagem de reprova ou não
  const sql = `INSERT INTO lancamento_nota (ID_Aluno, ID_Disciplina, ID_Professor, Nota_Final, Data_Lancamento) 
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE Nota_Final = VALUES(Nota_Final), Data_Lancamento = VALUES(Data_Lancamento)`;
    const values = [ID_Aluno, ID_Disciplina, ID_Professor, Nota_Final, Data_Lancamento];
    db.query(sql, values, (err, result) => {
      if (err) {
        console.error("Erro ao lançar nota:", err);
        return res.status(500).json({ error: "Erro ao lançar nota" });
      }
        let mensagem = "Nota lançada com sucesso.";
        // Ajustar critério de aprovação: se nota estiver na escala 0-10, usar 6 como corte, senão usar 60
        const corte = (Nota_Final <= 10) ? 6 : 60;
        if (Nota_Final < corte) {
          mensagem += " Aluno reprovado.";
        }
        res.status(200).json({ message: mensagem });
    });
});

    // Rota: Listar alunos (para a página de lançamento)
    router.get('/alunos', verificarAutenticacao, (req, res) => {
      // Retornar alunos junto com último lançamento (se existir) e nome da disciplina
      const sql = `
        SELECT a.ID_Aluno,
               a.Nome,
               a.CPF,
               ln.ID_Disciplina,
               ln.Nota_Final,
               ln.Data_Lancamento,
               d.Nome_Disciplina
        FROM aluno a
        LEFT JOIN (
          SELECT t1.*
          FROM lancamento_nota t1
          JOIN (
            SELECT ID_Aluno, MAX(Data_Lancamento) AS max_date
            FROM lancamento_nota
            GROUP BY ID_Aluno
          ) t2 ON t1.ID_Aluno = t2.ID_Aluno AND t1.Data_Lancamento = t2.max_date
        ) ln ON a.ID_Aluno = ln.ID_Aluno
        LEFT JOIN disciplina d ON ln.ID_Disciplina = d.ID_Disciplina
        ORDER BY a.Nome;
      `;
      db.query(sql, (err, results) => {
        if (err) {
          console.error('Erro ao buscar alunos com lançamentos:', err);
          return res.status(500).json({ error: 'Erro ao buscar alunos' });
        }
        res.json(results);
      });
    });


module.exports = router;