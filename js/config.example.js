// Supabase Configuration - EXEMPLO
// Copie este arquivo para config.js e preencha com suas credenciais

// Substitua estas variáveis pelas suas credenciais do Supabase
const SUPABASE_URL = 'https://seu-projeto.supabase.co';
const SUPABASE_ANON_KEY = 'sua-chave-anon-key';

// Inicializar cliente Supabase
let supabase;
if (typeof window !== 'undefined' && window.supabase) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
    console.error('Supabase library not loaded. Make sure the script is included in the HTML.');
}

