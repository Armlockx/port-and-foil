-- Adicionar coluna de tecnologias à tabela projects
-- Execute este script no SQL Editor do Supabase após executar supabase_setup.sql

-- Adicionar coluna technologies como JSONB para armazenar array de tecnologias
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS technologies JSONB DEFAULT '[]'::jsonb;

-- Criar índice GIN para buscas eficientes nas tecnologias
CREATE INDEX IF NOT EXISTS idx_projects_technologies ON projects USING GIN (technologies);

-- Comentário na coluna
COMMENT ON COLUMN projects.technologies IS 'Array JSON com as tecnologias utilizadas no projeto';

