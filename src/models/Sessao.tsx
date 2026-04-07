import { z } from 'zod';
import type { IFilme } from './Filme';
import type { ISala } from './Sala';

export interface ISessao {
    id?: number;
    dataHorario: Date; //NestJS chama assim agora
    filmeId: number;
    salaId: number;
    valorIngresso: number; //adicionado do nosso back-end novo
    
    filme?: IFilme;
    sala?: ISala;
}

export const sessaoSchema = z.object({
    id: z.number().optional(),
    filmeId: z.coerce.number().positive('Selecione um filme'),
    salaId: z.coerce.number().positive('Selecione uma sala'),
    dataHorario: z.coerce.date().refine((date) => date >= new Date(), {
        message: 'A data da sessão não pode ser retroativa'
    }),
    valorIngresso: z.coerce.number().positive('O valor deve ser maior que zero')
});