import { api } from "./api";

export const listarPedidos = async (): Promise<any[]> => {
    const response = await api('/pedidos');
    if (!response.ok) return [];
    return response.json();
};