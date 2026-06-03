// ============================================================
// BACKEND — server.js
// Sistema de Controle de Atendimento Terapêutico
// Node.js + Express + PostgreSQL
// ============================================================
// Instalar: npm install express pg cors dotenv body-parser
// Rodar:    node server.js
// ============================================================

const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ── Conexão PostgreSQL ──────────────────────────────────────
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "psicomotricidade",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
});

// ── Criar Tabelas ───────────────────────────────────────────
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pacientes (
      id SERIAL PRIMARY KEY,
      -- Identificação
      nome VARCHAR(255) NOT NULL,
      data_nascimento DATE,
      sexo CHAR(1),
      idade VARCHAR(20),
      peso VARCHAR(20),
      altura VARCHAR(20),
      frequenta_escola BOOLEAN,
      turno_escola VARCHAR(10),
      responsavel VARCHAR(255),
      parentesco VARCHAR(100),
      usuario VARCHAR(255),
      data_avaliacao DATE,
      -- Anamnese
      diagnostico TEXT,
      outro_diagnostico TEXT,
      quando_diagnostico TEXT,
      queixa_principal TEXT,
      historico_paciente TEXT,
      historia_parto TEXT,
      inspecao TEXT,
      primeiros_sinais TEXT,
      sofreu_acidente BOOLEAN,
      qual_acidente TEXT,
      acompanhamento_outros BOOLEAN,
      quais_profissionais TEXT,
      uso_medicamento BOOLEAN,
      qual_medicamento TEXT,
      -- Aspectos específicos
      suporte SMALLINT,
      rotina TEXT,
      gosta_brincar TEXT,
      sono VARCHAR(30),
      toma_medicamento_sono BOOLEAN,
      tem_hiperfoco BOOLEAN,
      tem_atencao BOOLEAN,
      le_escreve BOOLEAN,
      seletividade_alimentar BOOLEAN,
      tem_alergia BOOLEAN,
      qual_alergia TEXT,
      tem_sensibilidade BOOLEAN,
      qual_sensibilidade TEXT,
      senso_perigo BOOLEAN,
      comportamento_casa TEXT,
      humor TEXT,
      autonomia TEXT,
      dificuldade_espera BOOLEAN,
      aceita_comandos BOOLEAN,
      aceita_contrariado BOOLEAN,
      acesso_telas BOOLEAN,
      -- Aspectos sociais
      interacao_criancas BOOLEAN,
      comportamento_escola TEXT,
      dificuldade_ambientes_novos BOOLEAN,
      comportamento_fora_casa VARCHAR(50),
      outros_comportamentos TEXT,
      -- Aspectos motores
      anos_comecar_andar VARCHAR(20),
      dificuldade_marcha BOOLEAN,
      sobe_obstaculos BOOLEAN,
      gosta_pintar BOOLEAN,
      pinta_dentro_espacos BOOLEAN,
      compreende_lateralidade BOOLEAN,
      usa_duas_maos BOOLEAN,
      agitacao_motora BOOLEAN,
      senta_corretamente BOOLEAN,
      pula_obstaculos BOOLEAN,
      aceita_desafios BOOLEAN,
      -- Observações
      observacoes_profissional TEXT,
      -- Controle
      status VARCHAR(20) DEFAULT 'ativo',
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS sessoes (
      id SERIAL PRIMARY KEY,
      paciente_id INTEGER REFERENCES pacientes(id) ON DELETE CASCADE,
      data_sessao DATE NOT NULL,
      duracao_minutos INTEGER DEFAULT 50,
      tipo_sessao VARCHAR(50) DEFAULT 'individual',
      evolucao TEXT,
      atividades TEXT,
      comportamento TEXT,
      objetivos_proxima TEXT,
      profissional VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS devolutivas (
      id SERIAL PRIMARY KEY,
      paciente_id INTEGER REFERENCES pacientes(id) ON DELETE CASCADE,
      data_devolutiva DATE NOT NULL,
      tipo VARCHAR(20) DEFAULT 'devolutiva',
      conteudo TEXT,
      profissional VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);
  console.log("[DB] Tabelas verificadas/criadas com sucesso.");
}

// ── ROTAS PACIENTES ─────────────────────────────────────────

// Listar todos os pacientes
app.get("/api/pacientes", async (req, res) => {
  try {
    const { search } = req.query;
    let query = "SELECT id, nome, data_nascimento, diagnostico, status, created_at FROM pacientes";
    const params = [];
    if (search) {
      query += " WHERE nome ILIKE $1 OR diagnostico ILIKE $1";
      params.push(`%${search}%`);
    }
    query += " ORDER BY created_at DESC";
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Buscar paciente por ID
app.get("/api/pacientes/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM pacientes WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Paciente não encontrado" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Criar paciente
app.post("/api/pacientes", async (req, res) => {
  try {
    const d = req.body;
    const result = await pool.query(`
      INSERT INTO pacientes (
        nome, data_nascimento, sexo, idade, peso, altura,
        frequenta_escola, turno_escola, responsavel, parentesco, usuario, data_avaliacao,
        diagnostico, outro_diagnostico, quando_diagnostico, queixa_principal,
        historico_paciente, historia_parto, inspecao, primeiros_sinais,
        sofreu_acidente, qual_acidente, acompanhamento_outros, quais_profissionais,
        uso_medicamento, qual_medicamento,
        suporte, rotina, gosta_brincar, sono, toma_medicamento_sono,
        tem_hiperfoco, tem_atencao, le_escreve, seletividade_alimentar,
        tem_alergia, qual_alergia, tem_sensibilidade, qual_sensibilidade,
        senso_perigo, comportamento_casa, humor, autonomia,
        dificuldade_espera, aceita_comandos, aceita_contrariado, acesso_telas,
        interacao_criancas, comportamento_escola, dificuldade_ambientes_novos,
        comportamento_fora_casa, outros_comportamentos,
        anos_comecar_andar, dificuldade_marcha, sobe_obstaculos, gosta_pintar,
        pinta_dentro_espacos, compreende_lateralidade, usa_duas_maos,
        agitacao_motora, senta_corretamente, pula_obstaculos, aceita_desafios,
        observacoes_profissional
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,
        $21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,
        $39,$40,$41,$42,$43,$44,$45,$46,$47,$48,$49,$50,$51,$52,$53,$54,$55,$56,
        $57,$58,$59,$60,$61,$62,$63,$64
      ) RETURNING *`,
      [
        d.nome, d.data_nascimento, d.sexo, d.idade, d.peso, d.altura,
        d.frequenta_escola, d.turno_escola, d.responsavel, d.parentesco, d.usuario, d.data_avaliacao,
        d.diagnostico, d.outro_diagnostico, d.quando_diagnostico, d.queixa_principal,
        d.historico_paciente, d.historia_parto, d.inspecao, d.primeiros_sinais,
        d.sofreu_acidente, d.qual_acidente, d.acompanhamento_outros, d.quais_profissionais,
        d.uso_medicamento, d.qual_medicamento,
        d.suporte, d.rotina, d.gosta_brincar, d.sono, d.toma_medicamento_sono ?? d.sono === "medica",
        d.tem_hiperfoco, d.tem_atencao, d.le_escreve, d.seletividade_alimentar,
        d.tem_alergia, d.qual_alergia, d.tem_sensibilidade, d.qual_sensibilidade,
        d.senso_perigo, d.comportamento_casa, d.humor, d.autonomia,
        d.dificuldade_espera, d.aceita_comandos, d.aceita_contrariado, d.acesso_telas,
        d.interacao_criancas, d.comportamento_escola, d.dificuldade_ambientes_novos,
        d.comportamento_fora_casa, d.outros_comportamentos,
        d.anos_comecar_andar, d.dificuldade_marcha, d.sobe_obstaculos, d.gosta_pintar,
        d.pinta_dentro_espacos, d.compreende_lateralidade, d.usa_duas_maos,
        d.agitacao_motora, d.senta_corretamente, d.pula_obstaculos, d.aceita_desafios,
        d.observacoes_profissional
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Atualizar paciente
app.put("/api/pacientes/:id", async (req, res) => {
  try {
    const d = req.body;
    const result = await pool.query(`
      UPDATE pacientes SET
        nome=$1, data_nascimento=$2, sexo=$3, idade=$4, peso=$5, altura=$6,
        frequenta_escola=$7, turno_escola=$8, responsavel=$9, parentesco=$10, usuario=$11, data_avaliacao=$12,
        diagnostico=$13, outro_diagnostico=$14, quando_diagnostico=$15, queixa_principal=$16,
        historico_paciente=$17, historia_parto=$18, inspecao=$19, primeiros_sinais=$20,
        sofreu_acidente=$21, qual_acidente=$22, acompanhamento_outros=$23, quais_profissionais=$24,
        uso_medicamento=$25, qual_medicamento=$26,
        suporte=$27, rotina=$28, gosta_brincar=$29, sono=$30, toma_medicamento_sono=$31,
        tem_hiperfoco=$32, tem_atencao=$33, le_escreve=$34, seletividade_alimentar=$35,
        tem_alergia=$36, qual_alergia=$37, tem_sensibilidade=$38, qual_sensibilidade=$39,
        senso_perigo=$40, comportamento_casa=$41, humor=$42, autonomia=$43,
        dificuldade_espera=$44, aceita_comandos=$45, aceita_contrariado=$46, acesso_telas=$47,
        interacao_criancas=$48, comportamento_escola=$49, dificuldade_ambientes_novos=$50,
        comportamento_fora_casa=$51, outros_comportamentos=$52,
        anos_comecar_andar=$53, dificuldade_marcha=$54, sobe_obstaculos=$55, gosta_pintar=$56,
        pinta_dentro_espacos=$57, compreende_lateralidade=$58, usa_duas_maos=$59,
        agitacao_motora=$60, senta_corretamente=$61, pula_obstaculos=$62, aceita_desafios=$63,
        observacoes_profissional=$64, updated_at=NOW()
      WHERE id=$65 RETURNING *`,
      [
        d.nome, d.data_nascimento, d.sexo, d.idade, d.peso, d.altura,
        d.frequenta_escola, d.turno_escola, d.responsavel, d.parentesco, d.usuario, d.data_avaliacao,
        d.diagnostico, d.outro_diagnostico, d.quando_diagnostico, d.queixa_principal,
        d.historico_paciente, d.historia_parto, d.inspecao, d.primeiros_sinais,
        d.sofreu_acidente, d.qual_acidente, d.acompanhamento_outros, d.quais_profissionais,
        d.uso_medicamento, d.qual_medicamento,
        d.suporte, d.rotina, d.gosta_brincar, d.sono, d.toma_medicamento_sono ?? d.sono === "medica",
        d.tem_hiperfoco, d.tem_atencao, d.le_escreve, d.seletividade_alimentar,
        d.tem_alergia, d.qual_alergia, d.tem_sensibilidade, d.qual_sensibilidade,
        d.senso_perigo, d.comportamento_casa, d.humor, d.autonomia,
        d.dificuldade_espera, d.aceita_comandos, d.aceita_contrariado, d.acesso_telas,
        d.interacao_criancas, d.comportamento_escola, d.dificuldade_ambientes_novos,
        d.comportamento_fora_casa, d.outros_comportamentos,
        d.anos_comecar_andar, d.dificuldade_marcha, d.sobe_obstaculos, d.gosta_pintar,
        d.pinta_dentro_espacos, d.compreende_lateralidade, d.usa_duas_maos,
        d.agitacao_motora, d.senta_corretamente, d.pula_obstaculos, d.aceita_desafios,
        d.observacoes_profissional,
        req.params.id
      ]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Paciente não encontrado" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Inativar paciente
app.patch("/api/pacientes/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const result = await pool.query(
      "UPDATE pacientes SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING id, nome, status",
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── ROTAS SESSÕES ───────────────────────────────────────────

app.get("/api/pacientes/:id/sessoes", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM sessoes WHERE paciente_id=$1 ORDER BY data_sessao DESC",
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/sessoes", async (req, res) => {
  try {
    const d = req.body;
    const result = await pool.query(`
      INSERT INTO sessoes (paciente_id, data_sessao, duracao_minutos, tipo_sessao, evolucao, atividades, comportamento, objetivos_proxima, profissional)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [d.paciente_id, d.data_sessao, d.duracao_minutos || 50, d.tipo_sessao, d.evolucao, d.atividades, d.comportamento, d.objetivos_proxima, d.profissional]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/sessoes/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM sessoes WHERE id=$1", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── ROTAS DEVOLUTIVAS ───────────────────────────────────────

app.get("/api/pacientes/:id/devolutivas", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM devolutivas WHERE paciente_id=$1 ORDER BY data_devolutiva DESC",
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/devolutivas", async (req, res) => {
  try {
    const d = req.body;
    const result = await pool.query(`
      INSERT INTO devolutivas (paciente_id, data_devolutiva, tipo, conteudo, profissional)
      VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.paciente_id, d.data_devolutiva, d.tipo || "devolutiva", d.conteudo, d.profissional]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DASHBOARD ───────────────────────────────────────────────

app.get("/api/dashboard", async (req, res) => {
  try {
    const [total, ativos, sessoes_mes, proximas_devolutivas] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM pacientes"),
      pool.query("SELECT COUNT(*) FROM pacientes WHERE status='ativo'"),
      pool.query("SELECT COUNT(*) FROM sessoes WHERE EXTRACT(MONTH FROM data_sessao)=EXTRACT(MONTH FROM NOW()) AND EXTRACT(YEAR FROM data_sessao)=EXTRACT(YEAR FROM NOW())"),
      pool.query(`
        SELECT p.nome, MAX(d.data_devolutiva) as ultima_devolutiva,
               NOW()::date - MAX(d.data_devolutiva) as dias_sem_devolutiva
        FROM pacientes p
        LEFT JOIN devolutivas d ON d.paciente_id=p.id
        WHERE p.status='ativo'
        GROUP BY p.id, p.nome
        HAVING NOW()::date - MAX(d.data_devolutiva) > 80 OR MAX(d.data_devolutiva) IS NULL
        LIMIT 5
      `)
    ]);
    res.json({
      total_pacientes: parseInt(total.rows[0].count),
      pacientes_ativos: parseInt(ativos.rows[0].count),
      sessoes_mes: parseInt(sessoes_mes.rows[0].count),
      proximas_devolutivas: proximas_devolutivas.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── START ───────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || "127.0.0.1";

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

initDB().then(() => {
  app.listen(PORT, HOST, () => {
    console.log(`[SERVER] Rodando em http://${HOST}:${PORT}`);
    console.log(`[DB] Conectado a ${process.env.DB_NAME || "psicomotricidade"}`);
  });
});
