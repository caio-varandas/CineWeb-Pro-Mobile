import { api } from "./api";
import { ISala } from "../models/Sala";

const CAMINHO_SALAS = "/salas";

export const listarSalas = async (): Promise<ISala[]> => {
    const response = await api(CAMINHO_SALAS);
    return response.json();
};

export const getSalaPorId = async (id: number): Promise<ISala> => {
    const response = await api(`${CAMINHO_SALAS}/${id}`);
    return response.json();
};

export const cadastrarSala = async (sala: ISala): Promise<ISala> => {
    const response = await api(CAMINHO_SALAS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sala)
    });
    return response.json();
};

export const removerSala = async (id: number): Promise<void> => {
    await api(`${CAMINHO_SALAS}/${id}`, { method: 'DELETE' });
};

export const atualizarSala = async (sala: ISala): Promise<ISala> => {
    const response = await api(`${CAMINHO_SALAS}/${sala.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sala)
    });

    if (!response.ok) {
        throw new Error(`Erro ao atualizar: ${response.status} - ${response.statusText}`);
    }

    return response.json();
};