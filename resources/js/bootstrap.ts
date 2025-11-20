import axios from 'axios';

window.axios = axios;

// Garante que as requisições usem o mesmo esquema/host da página atual (evita mixed-content com ngrok HTTPS)
window.axios.defaults.baseURL = window.location.origin;
window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
