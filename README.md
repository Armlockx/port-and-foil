# Portfolio Moderno

Um portfólio moderno e responsivo com painel administrativo usando Supabase para autenticação e gerenciamento de projetos.

## 🚀 Características

- ✨ Design moderno com animações e efeitos visuais
- 📱 Totalmente responsivo (mobile-first)
- 🔐 Painel administrativo com autenticação Supabase
- 🎨 Interface moderna com gradientes e efeitos glassmorphism
- ⚡ Performance otimizada
- 🎯 Fácil de personalizar

## 📋 Pré-requisitos

- Conta no [Supabase](https://supabase.com/)
- Node.js (opcional, para desenvolvimento local)

## 🛠️ Instalação

### 1. Configurar Supabase

1. Crie um novo projeto no Supabase
2. No SQL Editor, execute o arquivo `supabase_setup.sql`
3. Vá em Settings > API e copie:
   - Project URL
   - Anon/Public Key

### 2. Configurar o Projeto

1. Abra o arquivo `js/config.js`
2. Substitua as variáveis com suas credenciais do Supabase:

```javascript
const SUPABASE_URL = 'https://seu-projeto.supabase.co';
const SUPABASE_ANON_KEY = 'sua-chave-anon-key';
```

### 3. Configurar Autenticação no Supabase

1. No painel do Supabase, vá em Authentication > Settings
2. Configure os providers de autenticação desejados (Email é o padrão)
3. Crie um usuário de teste em Authentication > Users

## 🎯 Como Usar

### Desenvolvimento Local

```bash
# Usando Python
python -m http.server 8000

# Ou usando Node.js
npm install
npm start
```

Acesse `http://localhost:8000` no navegador.

### Painel Administrativo

1. Acesse `http://localhost:8000/admin.html`
2. Faça login com suas credenciais do Supabase
3. Adicione, edite ou remova projetos

### Adicionar Projetos

No painel admin, preencha:
- **Título**: Nome do projeto
- **URL**: Link para o projeto hospedado
- **Descrição**: Descrição do projeto (opcional)
- **Thumbnail**: URL da imagem do projeto (opcional)
- **Ordem**: Ordem de exibição (números menores aparecem primeiro)

## 📁 Estrutura do Projeto

```
portfolio/
├── index.html          # Página principal
├── admin.html          # Painel administrativo
├── css/
│   ├── style.css      # Estilos principais
│   └── admin.css      # Estilos do painel admin
├── js/
│   ├── config.js      # Configuração Supabase
│   ├── main.js        # JavaScript principal
│   └── admin.js       # JavaScript do painel admin
├── supabase_setup.sql # Script SQL para setup
├── package.json       # Dependências
├── vercel.json        # Configuração Vercel
└── README.md          # Este arquivo
```

## 🚀 Deploy

### Vercel

1. Conecte seu repositório ao Vercel
2. O Vercel detectará automaticamente a configuração
3. Adicione as variáveis de ambiente (se necessário):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`

### Netlify

1. Conecte seu repositório ao Netlify
2. Configure o build command (se necessário)
3. Adicione as variáveis de ambiente no painel

## 🎨 Personalização

### Cores

Edite as variáveis CSS em `css/style.css`:

```css
:root {
    --primary-color: #6366f1;
    --secondary-color: #8b5cf6;
    --accent-color: #ec4899;
    /* ... */
}
```

### Conteúdo

- Edite `index.html` para personalizar textos e seções
- Modifique `js/main.js` para adicionar funcionalidades
- Ajuste `css/style.css` para mudar o visual

## 📝 Notas

- As políticas RLS (Row Level Security) estão configuradas para permitir leitura pública e escrita apenas para usuários autenticados
- Certifique-se de configurar corretamente as políticas de segurança no Supabase
- Para produção, considere adicionar validação adicional e sanitização de dados

## 📄 Licença

MIT

## 🤝 Contribuindo

Sinta-se à vontade para abrir issues e pull requests!

