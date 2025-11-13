const mysql = require("mysql2");

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "desenvolvimento",
    database: "saep_db",
});

// Seu código de teste de conexão aqui
connection.connect((err) => {
    if (err) {
        console.error("Erro ao conectar ao banco de dados MySQL:", err);
        return;
    }
    console.log("Conexão bem-sucedida ao banco de dados MySQL!");
});

module.exports = connection;
