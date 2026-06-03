import { api } from "./api";
import { IIngresso } from "../models/Ingresso";

const CAMINHO_PEDIDOS = "/pedidos";

export const comprarIngresso = async (dadosCompra: any) => {
    const response = await api(CAMINHO_PEDIDOS, {
        method: 'POST',
        body: JSON.stringify(dadosCompra)
    });

    if (!response.ok) {
        let mensagem = 'Falha na requisição';
        try {
            const erro = await response.json();
            console.log("NESTJS RECUSOU A VENDA:", JSON.stringify(erro, null, 2));
            if (typeof erro.message === 'string') mensagem = erro.message;
            else if (Array.isArray(erro.message)) mensagem = erro.message.join(', ');
        } catch {}
        throw new Error(mensagem);
    }

    return response.json();
};

export const getIngressosPorSessao = async (sessaoId: number): Promise<any[]> => {
    const response = await api(`/sessoes/${sessaoId}/ingressos`);
    if (!response.ok) return [];
    return response.json();
};

export const listarIngressos = async (): Promise<IIngresso[]> => {
    const response = await api('/ingressos');
    if (!response.ok) return [];
    return response.json();
};
