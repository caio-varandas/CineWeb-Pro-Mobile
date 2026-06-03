import { z } from 'zod';

export interface IUsuario {
    id?: number;
    email: string;
    name?: string;
    createdAt?: string;
    updatedAt?: string;
}

export const loginSchema = z.object({
    email: z.string().email('E-mail inválido'),
    password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export const registroSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
    email: z.string().email('E-mail inválido'),
    password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export const forgotPasswordSchema = z.object({
    email: z.string().email('E-mail inválido'),
});

export const resetPasswordSchema = z.object({
    token: z.string().min(1, 'Token obrigatório'),
    newPassword: z.string().min(6, 'A nova senha deve ter pelo menos 6 caracteres'),
});
