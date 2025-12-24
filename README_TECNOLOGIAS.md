# Adicionar Funcionalidade de Tecnologias

## Passo a Passo

### 1. Atualizar o Banco de Dados

Execute o script SQL `supabase_add_technologies.sql` no SQL Editor do Supabase:

```sql
-- Adicionar coluna de tecnologias à tabela projects
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS technologies JSONB DEFAULT '[]'::jsonb;

-- Criar índice GIN para buscas eficientes nas tecnologias
CREATE INDEX IF NOT EXISTS idx_projects_technologies ON projects USING GIN (technologies);
```

### 2. Funcionalidades Implementadas

✅ **Painel Admin:**
- Seção de checkboxes com 15 tecnologias principais
- Salvamento das tecnologias selecionadas no banco de dados
- Edição de tecnologias ao editar um projeto existente
- Exibição das tecnologias na lista de projetos do admin

✅ **Página Principal:**
- Badges de tecnologias exibidos nos cards de projetos
- Estilização moderna com hover effects
- Layout responsivo

### 3. Tecnologias Disponíveis

As seguintes tecnologias estão disponíveis para seleção:

1. JavaScript
2. HTML5
3. CSS3
4. React
5. Node.js
6. Supabase
7. PostgreSQL
8. TypeScript
9. Python
10. Git
11. GitHub
12. Vercel
13. Netlify
14. Tailwind CSS
15. Bootstrap

### 4. Como Usar

1. Acesse o painel admin (`admin.html`)
2. Ao adicionar ou editar um projeto, marque as tecnologias utilizadas
3. As tecnologias aparecerão como badges nos cards de projetos na página principal

### 5. Estrutura de Dados

As tecnologias são armazenadas como um array JSON no campo `technologies`:

```json
["JavaScript", "HTML5", "CSS3", "Supabase"]
```

### 6. Personalização

Para adicionar mais tecnologias, edite o arquivo `admin.html` e adicione novos checkboxes na seção `technologies-grid`:

```html
<label class="tech-checkbox">
    <input type="checkbox" name="technology" value="Nova Tecnologia">
    <span>Nova Tecnologia</span>
</label>
```

