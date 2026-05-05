-- ============================================================
-- Script SQL — Sistema PsicoMotor
-- Execute no PostgreSQL antes de iniciar o servidor
-- ============================================================

-- Criar banco de dados
CREATE DATABASE psicomotricidade
  WITH ENCODING 'UTF8'
  LC_COLLATE = 'pt_BR.UTF-8'
  LC_CTYPE = 'pt_BR.UTF-8';

-- Conectar ao banco
\c psicomotricidade;

-- As tabelas são criadas automaticamente pelo servidor Node.js
-- ao iniciar (função initDB), mas você pode criar manualmente:

CREATE TABLE IF NOT EXISTS pacientes (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  data_nascimento DATE,
  sexo CHAR(1),
  idade VARCHAR(20),
  peso VARCHAR(20),
  altura VARCHAR(20),
  frequenta_escola BOOLEAN,
  turno_escola VARCHAR(20),
  responsavel VARCHAR(255),
  parentesco VARCHAR(100),
  usuario VARCHAR(255),
  data_avaliacao DATE,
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
  interacao_criancas BOOLEAN,
  comportamento_escola TEXT,
  dificuldade_ambientes_novos BOOLEAN,
  comportamento_fora_casa VARCHAR(50),
  outros_comportamentos TEXT,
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
  observacoes_profissional TEXT,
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

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_sessoes_paciente ON sessoes(paciente_id);
CREATE INDEX IF NOT EXISTS idx_devolutivas_paciente ON devolutivas(paciente_id);
CREATE INDEX IF NOT EXISTS idx_pacientes_status ON pacientes(status);
CREATE INDEX IF NOT EXISTS idx_pacientes_nome ON pacientes USING gin(to_tsvector('portuguese', nome));
