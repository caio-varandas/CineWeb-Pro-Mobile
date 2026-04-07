import { z } from 'zod';

export interface ILanche {
    id?: number;
    nome: string;
    descricao?: string;
    preco: number;
}

export const lancheSchema = z.object({
    id: z.number().optional(),
    nome: z.string().min(1, "Nome obrigatório"),
    descricao: z.string().optional(),
    preco: z.coerce.number().min(0.1, "Preço inválido")
});