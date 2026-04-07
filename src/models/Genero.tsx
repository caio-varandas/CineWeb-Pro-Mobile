import { z } from 'zod';

export interface IGenero {
    id?: number;
    nome: string;
}

export const generoSchema = z.object({
    id: z.number().optional(),
    nome: z.string().min(1, 'Nome do gênero é obrigatório')
});