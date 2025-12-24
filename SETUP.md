# Guia de Configuração - Portfolio

Este guia irá ajudá-lo a configurar o portfólio do zero.

## 📋 Passo a Passo

### 1. Configurar Supabase

#### 1.1 Criar Projeto no Supabase

1. Acesse [https://supabase.com](https://supabase.com)
2. Faça login ou crie uma conta
3. Clique em "New Project"
4. Preencha:
   - **Name**: Nome do seu projeto (ex: "portfolio")
   - **Database Password**: Escolha uma senha forte
   - **Region**: Escolha a região mais próxima
5. Clique em "Create new project"
6. Aguarde alguns minutos enquanto o projeto é criado

#### 1.2 Configurar Banco de Dados

1. No painel do Supabase, vá em **SQL Editor** (ícone no menu lateral)
2. Clique em **New Query**
3. Copie e cole todo o conteúdo do arquivo `supabase_setup.sql`
4. Clique em **Run** (ou pressione Ctrl+Enter)
5. Você deve ver uma mensagem de sucesso

#### 1.3 Obter Credenciais

1. No painel do Supabase, vá em **Settings** (ícone de engrenagem)
2. Clique em **API**
3. Você verá:
   - **Project URL**: Copie este valor
   - **anon public key**: Copie este valor (não a service_role key!)

### 2. Configurar o Projeto Local

#### 2.1 Editar Configuração

1. Abra o arquivo `js/config.js`
2. Substitua os valores:

```javascript
const SUPABASE_URL = 'https://SEU-PROJETO.supabase.co';  // Cole o Project URL aqui
const SUPABASE_ANON_KEY = 'sua-chave-aqui';              // Cole o anon public key aqui
```

#### 2.2 Criar Usuário Admin

1. No painel do Supabase, vá em **Authentication** > **Users**
2. Clique em **Add user** > **Create new user**
3. Preencha:
   - **Email**: Seu email
   - **Password**: Uma senha forte
   - **Auto Confirm User**: Marque esta opção
4. Clique em **Create user**

### 3. Testar Localmente

#### 3.1 Iniciar Servidor Local

```bash
# Opção 1: Python (recomendado)
python -m http.server 8000

# Opção 2: Python 3
python3 -m http.server 8000

# Opção 3: Node.js (se tiver instalado)
npx http-server -p 8000
```

#### 3.2 Acessar o Site

1. Abra o navegador em `http://localhost:8000`
2. Você deve ver a página principal do portfólio
3. Acesse `http://localhost:8000/admin.html`
4. Faça login com o email e senha criados no passo 2.2

#### 3.3 Adicionar Primeiro Projeto

1. No painel admin, preencha o formulário:
   - **Título**: Nome do projeto
   - **URL**: Link do projeto (ex: https://github.com/seu-usuario/projeto)
   - **Descrição**: Descrição breve
   - **Thumbnail**: URL de uma imagem (opcional)
   - **Ordem**: 0 (para aparecer primeiro)
2. Clique em **Adicionar Projeto**
3. Volte para a página principal e verifique se o projeto aparece

### 4. Deploy (Opcional)

#### 4.1 Deploy no Vercel

1. Crie uma conta no [Vercel](https://vercel.com)
2. Conecte seu repositório GitHub
3. O Vercel detectará automaticamente a configuração
4. Clique em **Deploy**
5. Após o deploy, acesse o painel admin e adicione seus projetos

#### 4.2 Deploy no Netlify

1. Crie uma conta no [Netlify](https://netlify.com)
2. Conecte seu repositório GitHub
3. Configure:
   - **Build command**: (deixe vazio)
   - **Publish directory**: (deixe vazio ou coloque `/`)
4. Clique em **Deploy site**

## 🔒 Segurança

### Configurar Políticas RLS

As políticas RLS já estão configuradas no script SQL, mas você pode ajustá-las:

1. No Supabase, vá em **Authentication** > **Policies**
2. Selecione a tabela `projects`
3. Você verá as políticas criadas:
   - Leitura pública (qualquer um pode ver)
   - Escrita apenas para autenticados

### Dicas de Segurança

- ✅ Nunca compartilhe sua `service_role` key
- ✅ Use apenas a `anon` key no frontend
- ✅ Mantenha suas senhas seguras
- ✅ Ative 2FA no Supabase se disponível

## 🐛 Solução de Problemas

### Erro: "Invalid API key"

- Verifique se copiou a chave correta (anon key, não service_role)
- Verifique se não há espaços extras na chave
- Certifique-se de que o arquivo `js/config.js` está sendo carregado

### Erro: "Failed to fetch"

- Verifique sua conexão com a internet
- Verifique se o Project URL está correto
- Verifique se o projeto Supabase está ativo

### Projetos não aparecem

- Verifique se executou o script SQL corretamente
- Verifique se há projetos cadastrados no banco (via painel admin)
- Abra o Console do navegador (F12) para ver erros

### Não consigo fazer login

- Verifique se o usuário foi criado no Supabase
- Verifique se o email está correto
- Verifique se a senha está correta
- Tente resetar a senha no Supabase

## 📞 Suporte

Se encontrar problemas:

1. Verifique o Console do navegador (F12 > Console)
2. Verifique os logs do Supabase (Dashboard > Logs)
3. Consulte a [documentação do Supabase](https://supabase.com/docs)

## ✅ Checklist Final

- [ ] Projeto Supabase criado
- [ ] Script SQL executado com sucesso
- [ ] Credenciais configuradas em `js/config.js`
- [ ] Usuário admin criado
- [ ] Site funcionando localmente
- [ ] Login no painel admin funcionando
- [ ] Projeto de teste adicionado
- [ ] Projeto aparece na página principal
- [ ] Site responsivo no mobile (teste no navegador)

---

**Pronto!** Seu portfólio está configurado e funcionando! 🎉

