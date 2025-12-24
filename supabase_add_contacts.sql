-- Criar tabela de mensagens de contato
-- Execute este script no SQL Editor do Supabase

-- Criar tabela de contatos
CREATE TABLE IF NOT EXISTS contacts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    user_agent TEXT,
    ip_address TEXT
);

-- Criar índice para busca por status
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status);

-- Criar índice para busca por data
CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at DESC);

-- Habilitar Row Level Security (RLS)
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Política: Permitir inserção pública (qualquer um pode enviar mensagem)
CREATE POLICY "Qualquer um pode enviar mensagens de contato"
    ON contacts
    FOR INSERT
    WITH CHECK (true);

-- Política: Apenas usuários autenticados podem ler mensagens
CREATE POLICY "Usuários autenticados podem ler mensagens"
    ON contacts
    FOR SELECT
    USING (auth.role() = 'authenticated');

-- Política: Apenas usuários autenticados podem atualizar mensagens
CREATE POLICY "Usuários autenticados podem atualizar mensagens"
    ON contacts
    FOR UPDATE
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- Política: Apenas usuários autenticados podem deletar mensagens
CREATE POLICY "Usuários autenticados podem deletar mensagens"
    ON contacts
    FOR DELETE
    USING (auth.role() = 'authenticated');

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_contacts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para atualizar updated_at
CREATE TRIGGER update_contacts_updated_at
    BEFORE UPDATE ON contacts
    FOR EACH ROW
    EXECUTE FUNCTION update_contacts_updated_at();

-- Comentários nas colunas
COMMENT ON TABLE contacts IS 'Tabela que armazena as mensagens de contato recebidas';
COMMENT ON COLUMN contacts.id IS 'Identificador único da mensagem';
COMMENT ON COLUMN contacts.name IS 'Nome do remetente';
COMMENT ON COLUMN contacts.email IS 'Email do remetente';
COMMENT ON COLUMN contacts.message IS 'Mensagem enviada';
COMMENT ON COLUMN contacts.status IS 'Status da mensagem: new, read, replied, archived';
COMMENT ON COLUMN contacts.created_at IS 'Data de criação da mensagem';
COMMENT ON COLUMN contacts.updated_at IS 'Data da última atualização';
COMMENT ON COLUMN contacts.user_agent IS 'User agent do navegador do remetente';
COMMENT ON COLUMN contacts.ip_address IS 'Endereço IP do remetente (se disponível)';

