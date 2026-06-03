import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import { comprarIngresso } from './IngressoService';

const STORAGE_KEY = '@cineweb:ingressos';

export interface IngressoLocal {
    localId: string;          // id único local (uuid simples)
    pedidoId?: number;        // id sincronizado com backend
    sincronizado: boolean;    // true = já existe no banco remoto
    criadoEm: string;         // ISO date
    sessaoId: number;
    valorTotal: number;
    filmeTitulo?: string;
    salaNumero?: string;
    dataHorario?: string;
    ingressos: { posicao: string; tipo: 'INTEIRA' | 'MEIA'; valorPago?: number }[];
    lanches: { lancheId: number; nome?: string; quantidade: number; precoUnit?: number }[];
}

const gerarId = () =>
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const listarLocais = async (): Promise<IngressoLocal[]> => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
        const arr = JSON.parse(raw) as IngressoLocal[];
        return Array.isArray(arr) ? arr : [];
    } catch {
        return [];
    }
};

const salvarTudo = async (arr: IngressoLocal[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
};

/**
 * Salva localmente um pedido (independente do sync com o backend).
 * Se ainda não estiver sincronizado, tentará subir na próxima sync.
 */
export const adicionarLocal = async (
    dados: Omit<IngressoLocal, 'localId' | 'sincronizado' | 'criadoEm'> &
        Partial<Pick<IngressoLocal, 'pedidoId' | 'sincronizado'>>,
): Promise<IngressoLocal> => {
    const todos = await listarLocais();
    const novo: IngressoLocal = {
        localId: gerarId(),
        sincronizado: !!dados.sincronizado,
        criadoEm: new Date().toISOString(),
        ...dados,
        pedidoId: dados.pedidoId,
    };
    todos.unshift(novo);
    await salvarTudo(todos);
    return novo;
};

export const removerLocal = async (localId: string) => {
    const todos = await listarLocais();
    const novos = todos.filter((t) => t.localId !== localId);
    await salvarTudo(novos);
};

export const buscarPorLocalId = async (localId: string) => {
    const todos = await listarLocais();
    return todos.find((t) => t.localId === localId) || null;
};

const marcarSincronizado = async (localId: string, pedidoId: number) => {
    const todos = await listarLocais();
    const atualizados = todos.map((t) =>
        t.localId === localId ? { ...t, pedidoId, sincronizado: true } : t,
    );
    await salvarTudo(atualizados);
    return atualizados.find((t) => t.localId === localId) || null;
};

/**
 * Envia ao backend um pedido salvo localmente. Se sucesso, marca como sincronizado.
 */
export const sincronizarPedido = async (ingresso: IngressoLocal) => {
    const payload = {
        sessaoId: Number(ingresso.sessaoId),
        ingressos: ingresso.ingressos.map((i) => ({ posicao: i.posicao, tipo: i.tipo })),
        lanches: ingresso.lanches.map((l) => ({
            lancheId: Number(l.lancheId),
            quantidade: Number(l.quantidade),
        })),
        valorTotal: Number(ingresso.valorTotal),
    };
    const resposta = await comprarIngresso(payload);
    if (resposta?.id) {
        await marcarSincronizado(ingresso.localId, resposta.id);
    }
    return resposta;
};

/**
 * Tenta subir todos os pedidos que ainda estão pendentes de sync.
 * Retorna estatística do que foi feito.
 */
export const sincronizarPendentes = async () => {
    const todos = await listarLocais();
    const pendentes = todos.filter((t) => !t.sincronizado);

    let ok = 0;
    let falha = 0;
    for (const p of pendentes) {
        try {
            await sincronizarPedido(p);
            ok++;
        } catch (e) {
            falha++;
        }
    }
    return { pendentes: pendentes.length, sincronizados: ok, falhas: falha };
};

/**
 * Puxa os pedidos do backend e adiciona ao storage local os que ainda não estiverem
 * presentes. Útil quando o usuário troca de aparelho.
 */
export const baixarDoBackend = async () => {
    const response = await api('/pedidos');
    if (!response.ok) return { baixados: 0 };
    const pedidos = (await response.json()) as any[];

    const locais = await listarLocais();
    const idsConhecidos = new Set(locais.filter((l) => l.pedidoId).map((l) => l.pedidoId!));

    let baixados = 0;
    for (const p of pedidos) {
        if (idsConhecidos.has(p.id)) continue;
        const primeiro = p.ingressos?.[0];
        const sessao = primeiro?.sessao;
        const filmeTitulo = sessao?.filme?.titulo;
        const salaNumero = sessao?.sala?.numero;
        const dataHorario = sessao?.dataHorario;

        await adicionarLocal({
            sessaoId: Number(sessao?.id || primeiro?.sessaoId || 0),
            valorTotal: Number(p.valorTotal || 0),
            filmeTitulo,
            salaNumero,
            dataHorario,
            ingressos: (p.ingressos || []).map((i: any) => ({
                posicao: i.posicao,
                tipo: i.tipo as 'INTEIRA' | 'MEIA',
                valorPago: Number(i.valorPago),
            })),
            lanches: (p.lanches || []).map((l: any) => ({
                lancheId: Number(l.id),
                nome: l.nome,
                quantidade: 1,
                precoUnit: Number(l.preco),
            })),
            pedidoId: p.id,
            sincronizado: true,
        });
        baixados++;
    }
    return { baixados };
};

/**
 * Faz o ciclo completo de sincronização:
 *  1) sobe pendentes locais
 *  2) baixa pedidos do servidor que ainda não estão locais
 */
export const sincronizarTudo = async () => {
    const subida = await sincronizarPendentes();
    let descida = { baixados: 0 };
    try {
        descida = await baixarDoBackend();
    } catch {}
    return { ...subida, baixados: descida.baixados };
};
