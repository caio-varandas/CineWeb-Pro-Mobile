import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { IUsuario } from '../models/Usuario';
import {
    login as loginService,
    registrar as registrarService,
    logout as logoutService,
    getUsuarioLogado,
    checarSessao,
} from '../services/AuthService';
import { getToken } from '../services/api';

interface AuthContextData {
    usuario: IUsuario | null;
    carregando: boolean;
    autenticado: boolean;
    login: (email: string, password: string) => Promise<void>;
    registrar: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [usuario, setUsuario] = useState<IUsuario | null>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        carregarSessao();
    }, []);

    const carregarSessao = async () => {
        try {
            const token = await getToken();
            if (!token) {
                setUsuario(null);
                return;
            }

            const local = await getUsuarioLogado();
            if (local) setUsuario(local);

            // Valida token no backend (se falhar, derruba a sessão)
            const remoto = await checarSessao().catch(() => null);
            if (remoto) setUsuario(remoto);
            else setUsuario(null);
        } finally {
            setCarregando(false);
        }
    };

    const login = async (email: string, password: string) => {
        const data = await loginService(email, password);
        setUsuario(data.user);
    };

    const registrar = async (name: string, email: string, password: string) => {
        const data = await registrarService(name, email, password);
        setUsuario(data.user);
    };

    const logout = async () => {
        await logoutService();
        setUsuario(null);
    };

    return (
        <AuthContext.Provider
            value={{
                usuario,
                carregando,
                autenticado: !!usuario,
                login,
                registrar,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
