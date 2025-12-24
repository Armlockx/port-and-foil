-- Setup do banco de dados para o Portfolio
-- Execute este script no SQL Editor do Supabase

-- Criar tabela de projetos
CREATE TABLE IF NOT EXISTS projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    description TEXT,
    thumbnail TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Criar índice para ordenação
CREATE INDEX IF NOT EXISTS idx_projects_order ON projects(order_index);

-- Habilitar Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Política: Permitir leitura pública (qualquer um pode ver os projetos)
CREATE POLICY "Projetos são públicos para leitura"
    ON projects
    FOR SELECT
    USING (true);

-- Política: Apenas usuários autenticados podem inserir projetos
CREATE POLICY "Usuários autenticados podem inserir projetos"
    ON projects
    FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Política: Apenas usuários autenticados podem atualizar projetos
CREATE POLICY "Usuários autenticados podem atualizar projetos"
    ON projects
    FOR UPDATE
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- Política: Apenas usuários autenticados podem deletar projetos
CREATE POLICY "Usuários autenticados podem deletar projetos"
    ON projects
    FOR DELETE
    USING (auth.role() = 'authenticated');

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para atualizar updated_at
CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários nas colunas
COMMENT ON TABLE projects IS 'Tabela que armazena os projetos do portfólio';
COMMENT ON COLUMN projects.id IS 'Identificador único do projeto';
COMMENT ON COLUMN projects.title IS 'Título do projeto';
COMMENT ON COLUMN projects.url IS 'URL do projeto hospedado';
COMMENT ON COLUMN projects.description IS 'Descrição do projeto';
COMMENT ON COLUMN projects.thumbnail IS 'URL da imagem thumbnail do projeto';
COMMENT ON COLUMN projects.order_index IS 'Ordem de exibição dos projetos';
COMMENT ON COLUMN projects.created_at IS 'Data de criação do registro';
COMMENT ON COLUMN projects.updated_at IS 'Data da última atualização do registro';

