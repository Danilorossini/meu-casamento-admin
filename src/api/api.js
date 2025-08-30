import axios from 'axios';

// Cria uma instância do axios com configurações padrão
const api = axios.create({
  baseURL: 'https://meu-casamento-backend.onrender.com/api'
});

// Interceptor que é executado ANTES de cada requisição ser enviada.
api.interceptors.request.use(
  (config) => {
    // --- INÍCIO DO CÓDIGO DE DIAGNÓSTICO ---
    console.log('[API Interceptor] A executar...');

    // Pega o token de admin que foi guardado no navegador durante o login
    const token = localStorage.getItem('admin_token');

    if (token) {
      console.log('[API Interceptor] Token encontrado:', token);
      config.headers['Authorization'] = `Bearer ${token}`;
    } else {
      console.warn('[API Interceptor] ATENÇÃO: Nenhum token de admin encontrado no localStorage.');
    }
    // --- FIM DO CÓDIGO DE DIAGNÓSTICO ---

    // Retorna a configuração da requisição para que ela possa continuar
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
