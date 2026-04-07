import { api } from "./api";
import { ISessao } from "../models/Sessao";

const CAMINHO_SESSOES = "/sessoes";

export const listarSessoes = async (): Promise<ISessao[]> => {
    const response = await api(CAMINHO_SESSOES);
    return response.json();
};

export const cadastrarSessao = async (sessao: ISessao): Promise<ISessao> => {
    const response = await api(CAMINHO_SESSOES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessao)
    });
    return response.json();
};

export const removerSessao = async (id: number): Promise<void> => {
    await api(`${CAMINHO_SESSOES}/${id}`, { method: 'DELETE' });
};

export const getSessaoPorId = async (id: number): Promise<ISessao> => {
    const response = await api(`${CAMINHO_SESSOES}/${id}`);
    return response.json();
};

export const atualizarSessao = async (sessao: ISessao): Promise<ISessao> => {
    const dadosParaAtualizar = {
        filmeId: Number(sessao.filmeId),
        salaId: Number(sessao.salaId),
        dataHorario: sessao.dataHorario,
        valorIngresso: Number(sessao.valorIngresso)
    };

    const response = await api(`/sessoes/${sessao.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosParaAtualizar)
    });
    return response.json();
};