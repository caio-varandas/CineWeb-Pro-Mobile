const BASE_URL = 'http://192.168.15.5:3000';

export const api = async (endpoint: string, options: RequestInit = {}) => {
  return fetch(`${BASE_URL}${endpoint}`, options);
};