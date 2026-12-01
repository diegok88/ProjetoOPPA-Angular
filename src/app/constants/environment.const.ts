const API_HOST_FISICO = 'localhost';
const API_HOST_EMULADOR = '10.0.2.2';
const USAR_EMULADOR = false;

const API_HOST = USAR_EMULADOR ? API_HOST_EMULADOR : API_HOST_FISICO;

export const environment = {
  production: false,
  apiUrl: `http://${API_HOST}:3000`,
  wsUrl: `ws://${API_HOST}:3000/estado-ativo`,
};
