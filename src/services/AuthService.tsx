import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setToken } from './api';
import { IUsuario } from '../models/Usuario';

const USER_KEY = '@cineweb:user';

export interface AuthResponse {
    user: IUsuario;
    accessToken: string;
}

const tratar = async (response: Response) => {
    if (!response.ok) {
        let mensagem = 'Falha na requisição';
        try {
            const erro = await response.json();
            if (typeof erro.message === 'string') mensagem = erro.message;
            else if (Array.isArray(erro.message)) mensagem = erro.message.join(', ');
        } catch {}
        throw new Error(mensagem);
    }
    return response.json();
};

export const login = async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    const data: AuthResponse = await tratar(response);
    await setToken(data.accessToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data;
};

export const registrar = async (
    name: string,
    email: string,
    password: string,
): Promise<AuthResponse> => {
    const response = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
    });
    const data: AuthResponse = await tratar(response);
    await setToken(data.accessToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data;
};

export const esqueciSenha = async (email: string) => {
    const response = await api('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
    });
    return tratar(response);
};

export const resetarSenha = async (token: string, newPassword: string) => {
    const response = await api('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
    });
    return tratar(response);
};

export const logout = async () => {
    await setToken(null);
    await AsyncStorage.removeItem(USER_KEY);
};

export const getUsuarioLogado = async (): Promise<IUsuario | null> => {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as IUsuario) : null;
};

export const checarSessao = async (): Promise<IUsuario | null> => {
    const response = await api('/auth/me');
    if (!response.ok) {
        await logout();
        return null;
    }
    const data = await response.json();
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(data));
    return data;
};
