import { api } from "./api";
import { IFilme } from "../models/Filme";

const CAMINHO_FILMES = "/filmes";

export const listarFilmes = async (): Promise<IFilme[]> => {
    const response = await api(CAMINHO_FILMES);
    return response.json();
};

export const getFilmePorId = async (id: number): Promise<IFilme> => {
    const response = await api(`${CAMINHO_FILMES}/${id}`);
    return response.json();
};

export const cadastrarFilme = async (filme: IFilme): Promise<IFilme> => {
    const response = await api(CAMINHO_FILMES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filme)
    });
    return response.json();
};

export const removerFilme = async (id: number): Promise<void> => {
    const response = await api(`${CAMINHO_FILMES}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error(`Erro ao deletar: ${response.status}`);
};

export const atualizarFilme = async (filme: IFilme): Promise<IFilme> => {

    const dadosParaAtualizar = {
        titulo: filme.titulo,
        duracao: filme.duracao,
        classificacaoEtaria: filme.classificacaoEtaria,
        generoId: filme.generoId
    };

    const response = await api(`${CAMINHO_FILMES}/${filme.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosParaAtualizar)
    });
    
    if (!response.ok) {
        throw new Error(`Erro ao atualizar: ${response.status} - ${response.statusText}`);
    }

    return response.json();
};