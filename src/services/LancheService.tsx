import { api } from "./api";
import { ILanche } from "../models/Lanche";

const CAMINHO = "/lanches-combos";

export const listarLanches = async (): Promise<ILanche[]> => {
    const response = await api(CAMINHO);
    return response.json();
};

export const cadastrarLanche = async (lanche: ILanche): Promise<ILanche> => {
    const response = await api(CAMINHO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lanche)
    });
    return response.json();
};

export const removerLanche = async (id: number): Promise<void> => {
    await api(`${CAMINHO}/${id}`, { method: 'DELETE' });
};