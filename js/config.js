// Supabase Configuration
// Substitua estas variáveis pelas suas credenciais do Supabase
const SUPABASE_URL = 'https://ucnnfxraaptqxxeuejis.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVjbm5meHJhYXB0cXh4ZXVlamlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2MDY1NjQsImV4cCI6MjA4MjE4MjU2NH0.xXBoCWZyn_bKg-ebykQJw4g8lfhDb81fmWUE7Nst7sY';

// Inicializar cliente Supabase globalmente
(function() {
    function initSupabase() {
        if (typeof window.supabase !== 'undefined' && !window.supabaseClient) {
            window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            console.log('Supabase inicializado com sucesso');
            return true;
        }
        return false;
    }
    
    // Tentar inicializar imediatamente
    if (!initSupabase()) {
        // Se não funcionou, aguardar o carregamento completo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initSupabase);
        }
        
        // Fallback: tentar após window.load
        window.addEventListener('load', function() {
            if (!window.supabaseClient) {
                initSupabase();
            }
        });
    }
    
    // Função helper para garantir que Supabase está pronto
    window.getSupabase = function() {
        if (window.supabaseClient) {
            return window.supabaseClient;
        }
        
        // Tentar inicializar novamente
        if (initSupabase()) {
            return window.supabaseClient;
        }
        
        throw new Error('Supabase não foi inicializado. Verifique se a biblioteca foi carregada.');
    };
})();

