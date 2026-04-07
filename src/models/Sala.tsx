import { z } from 'zod';

export interface ISala {
    id?: number;
    numero: string; //NestJS espera string para o número da sala
    capacidade: number;
}

export const salaSchema = z.object({
    id: z.number().optional(),
    numero: z.string().min(1, 'Número da sala obrigatório'),
    capacidade: z.coerce.number().positive('Capacidade deve ser positiva')
});