-- Adicionar colunas para configurações de imagem (posição e zoom)
-- Execute este script no SQL Editor do Supabase após executar supabase_setup.sql

-- Adicionar colunas para posição e zoom da imagem
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS image_position_x INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS image_position_y INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS image_zoom INTEGER DEFAULT 100;

-- Comentários nas colunas
COMMENT ON COLUMN projects.image_position_x IS 'Posição X da imagem em porcentagem (0-100)';
COMMENT ON COLUMN projects.image_position_y IS 'Posição Y da imagem em porcentagem (0-100)';
COMMENT ON COLUMN projects.image_zoom IS 'Zoom da imagem em porcentagem (100-300)';

