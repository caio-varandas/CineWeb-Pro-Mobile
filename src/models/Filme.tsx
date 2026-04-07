import { z } from 'zod';

export interface IFilme {
    id?: number;
    titulo: string;
    classificacaoEtaria: string;
    duracao: number;
    generoId: number;
    genero?: { nome: string };
}

export const filmeSchema = z.object({
    id: z.number().optional(),
    titulo: z.string().min(1, 'O título é obrigatório'),
    classificacaoEtaria: z.string().min(1, 'Classificação obrigatória'),
    duracao: z.coerce.number().positive('Duração deve ser maior que 0'),
    generoId: z.coerce.number().positive('Selecione um gênero')
});