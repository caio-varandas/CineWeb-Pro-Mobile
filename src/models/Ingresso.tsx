import { z } from 'zod';
import type { ISessao } from './Sessao';

export interface IIngresso {
    id?: number;
    sessaoId: number;
    pedidoId?: number;
    tipo: string;
    valorPago: number;
    sessao?: ISessao;
}

export const ingressoSchema = z.object({
    id: z.number().optional(),
    sessaoId: z.coerce.number().positive(),
    pedidoId: z.coerce.number().optional(),
    tipo: z.string().min(1, 'Tipo de ingresso obrigatório'),
    valorPago: z.coerce.number().positive('Valor inválido')
});