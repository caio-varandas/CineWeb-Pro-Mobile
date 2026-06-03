import AsyncStorage from '@react-native-async-storage/async-storage';

// =======================================================================
// CONFIGURAÇÃO DA URL DA API
// -----------------------------------------------------------------------
// - Web/Emulador iOS:  http://localhost:3000
// - Emulador Android:  http://10.0.2.2:3000
// - Dispositivo real:  http://SEU_IP_LOCAL:3000 (ex.: 192.168.0.10)
// Troque a linha abaixo conforme o cenário em que você for testar.
// =======================================================================
//export const BASE_URL = 'http://localhost:3000';
//export const BASE_URL = 'http://10.0.2.2:3000';
export const BASE_URL = 'http://192.168.15.3:3000';

const TOKEN_KEY = '@cineweb:token';

export const setToken = async (token: string | null) => {
  if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  else await AsyncStorage.removeItem(TOKEN_KEY);
};

export const getToken = async () => AsyncStorage.getItem(TOKEN_KEY);

export const api = async (endpoint: string, options: RequestInit = {}) => {
  const token = await getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  return fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
};
