import { api } from "./api";
import { IIngresso } from "../models/Ingresso";

const CAMINHO_PEDIDOS = "/pedidos";

export const comprarIngresso = async (dadosCompra: any): Promise<any> => {
    const response = await api(CAMINHO_PEDIDOS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosCompra)
    });
    return response.json();
};

export const getIngressosPorSessao = async (sessaoId: number): Promise<any[]> => {
    // Busca os ingressos vinculados a esta sessão lá no seu NestJS
    const response = await api(`/sessoes/${sessaoId}/ingressos`);
    if (!response.ok) return [];
    return response.json();
};

export const listarIngressos = async (): Promise<IIngresso[]> => {
    const response = await api('/ingressos'); // Pega todos os ingressos soltos
    if (!response.ok) return [];
    return response.json();
};