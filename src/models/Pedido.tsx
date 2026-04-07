import { z } from 'zod';
import type { IIngresso } from './Ingresso';
import type { ILanche } from './Lanche';

export interface IPedido {
    id?: number;
    valorTotal: number;
    dataHora: Date;
    ingressos?: IIngresso[];
    lanches?: ILanche[];
}

export const pedidoSchema = z.object({

    ingressosIds: z.array(z.number()).optional(),
    lanchesIds: z.array(z.number()).optional()
}).refine(dados => {
    const temIngresso = dados.ingressosIds && dados.ingressosIds.length > 0;
    const temLanche = dados.lanchesIds && dados.lanchesIds.length > 0;
    return temIngresso || temLanche;
}, {
    message: "O pedido precisa ter pelo menos um ingresso ou lanche"
});