import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Share,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { IngressoLocal, buscarPorLocalId } from '../../../services/IngressoStorage';

export const Comprovante = ({ route, navigation }: any) => {
    const localId: string | undefined = route?.params?.localId;
    const metodoPagamento: string = route?.params?.metodoPagamento || '—';
    const aviso: string | null = route?.params?.aviso || null;

    const [ingresso, setIngresso] = useState<IngressoLocal | null>(null);
    const [carregando, setCarregando] = useState(true);

    useFocusEffect(
        useCallback(() => {
            carregar();
        }, []),
    );

    const carregar = async () => {
        try {
            if (!localId) {
                navigation.goBack();
                return;
            }
            const dados = await buscarPorLocalId(localId);
            setIngresso(dados);
        } finally {
            setCarregando(false);
        }
    };

    const formatarDataHora = (iso?: string) => {
        if (!iso) return '—';
        const d = new Date(iso);
        return `${d.toLocaleDateString('pt-BR')} ${d.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
        })}`;
    };

    const compartilhar = async () => {
        if (!ingresso) return;
        const linhas = [
            '╔══════════════════════════╗',
            '   COMPROVANTE - CINEWEB   ',
            '╚══════════════════════════╝',
            '',
            `Filme: ${ingresso.filmeTitulo || '—'}`,
            `Sala: ${ingresso.salaNumero || '—'}`,
            `Sessão: ${formatarDataHora(ingresso.dataHorario)}`,
            '',
            'INGRESSOS:',
            ...ingresso.ingressos.map((i) => {
                const [r, c] = i.posicao.split('-').map(Number);
                const label = `${String.fromCharCode(65 + r)}${c + 1}`;
                return `  Assento ${label} - ${i.tipo} - R$ ${Number(i.valorPago || 0).toFixed(2)}`;
            }),
            '',
            ...(ingresso.lanches.length > 0
                ? [
                      'BOMBONIÈRE:',
                      ...ingresso.lanches.map(
                          (l) => `  ${l.quantidade}x ${l.nome || `Item #${l.lancheId}`}`,
                      ),
                      '',
                  ]
                : []),
            `Pagamento: ${metodoPagamento}`,
            `TOTAL: R$ ${Number(ingresso.valorTotal).toFixed(2)}`,
            '',
            `Pedido #${ingresso.pedidoId || ingresso.localId}`,
            `Status: ${ingresso.sincronizado ? 'CONFIRMADO' : 'PENDENTE DE SINC'}`,
        ].join('\n');

        try {
            await Share.share({ message: linhas, title: 'Comprovante CineWeb' });
        } catch {}
    };

    if (carregando) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#e50914" />
            </View>
        );
    }

    if (!ingresso) {
        return (
            <View style={styles.center}>
                <Text style={{ color: '#fff' }}>Comprovante não encontrado.</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
            <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={70} color="#28a745" />
                <Text style={styles.successTitle}>Pagamento aprovado!</Text>
                <Text style={styles.successSub}>Seu comprovante está pronto</Text>
            </View>

            {aviso && (
                <View style={styles.warnBox}>
                    <Ionicons name="warning" size={18} color="#ffc107" />
                    <Text style={styles.warnText}>{aviso}</Text>
                </View>
            )}

            <View style={styles.ticket}>
                {/* picotado superior */}
                <View style={styles.notchRow}>
                    <View style={styles.notchLeft} />
                    <View style={styles.notchRight} />
                </View>

                <View style={styles.ticketContent}>
                    <Text style={styles.ticketLabel}>FILME</Text>
                    <Text style={styles.ticketFilme}>{ingresso.filmeTitulo || '—'}</Text>

                    <View style={styles.ticketGrid}>
                        <View style={styles.ticketCell}>
                            <Text style={styles.ticketLabel}>SALA</Text>
                            <Text style={styles.ticketValue}>{ingresso.salaNumero || '—'}</Text>
                        </View>
                        <View style={styles.ticketCell}>
                            <Text style={styles.ticketLabel}>SESSÃO</Text>
                            <Text style={styles.ticketValue}>
                                {formatarDataHora(ingresso.dataHorario)}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.dashedLine} />

                    <Text style={[styles.ticketLabel, { marginBottom: 8 }]}>ASSENTOS</Text>
                    {ingresso.ingressos.map((ing, idx) => {
                        const [r, c] = ing.posicao.split('-').map(Number);
                        const label = `${String.fromCharCode(65 + r)}${c + 1}`;
                        return (
                            <View key={idx} style={styles.linhaAssento}>
                                <View style={styles.bullet}>
                                    <Text style={styles.bulletText}>{label}</Text>
                                </View>
                                <Text style={styles.linhaText}>
                                    {ing.tipo === 'MEIA' ? 'Meia entrada' : 'Inteira'}
                                </Text>
                                <Text style={styles.linhaPreco}>
                                    R$ {Number(ing.valorPago || 0).toFixed(2)}
                                </Text>
                            </View>
                        );
                    })}

                    {ingresso.lanches.length > 0 && (
                        <>
                            <View style={styles.dashedLine} />
                            <Text style={[styles.ticketLabel, { marginBottom: 8 }]}>
                                BOMBONIÈRE
                            </Text>
                            {ingresso.lanches.map((l, idx) => (
                                <View key={idx} style={styles.linhaAssento}>
                                    <Text style={styles.linhaText}>
                                        {l.quantidade}x {l.nome || `Item #${l.lancheId}`}
                                    </Text>
                                    {l.precoUnit !== undefined && (
                                        <Text style={styles.linhaPreco}>
                                            R$ {(Number(l.precoUnit) * l.quantidade).toFixed(2)}
                                        </Text>
                                    )}
                                </View>
                            ))}
                        </>
                    )}

                    <View style={styles.dashedLine} />

                    <View style={styles.linhaTotal}>
                        <Text style={styles.totalLabel}>TOTAL PAGO</Text>
                        <Text style={styles.totalValor}>
                            R$ {Number(ingresso.valorTotal).toFixed(2)}
                        </Text>
                    </View>

                    <Text style={[styles.metaText, { textAlign: 'center', marginTop: 10 }]}>
                        Pagamento via {metodoPagamento}
                    </Text>
                </View>

                <View style={styles.ticketFooter}>
                    <Text style={styles.codigo}>
                        #{ingresso.pedidoId || ingresso.localId.slice(0, 10).toUpperCase()}
                    </Text>
                    <View
                        style={[
                            styles.statusBadge,
                            ingresso.sincronizado
                                ? { backgroundColor: '#28a745' }
                                : { backgroundColor: '#ffc107' },
                        ]}
                    >
                        <Text style={styles.statusText}>
                            {ingresso.sincronizado ? 'CONFIRMADO' : 'AGUARDANDO SYNC'}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.actionsBox}>
                <TouchableOpacity style={styles.actionBtn} onPress={compartilhar}>
                    <Ionicons name="share-social" size={18} color="#fff" />
                    <Text style={styles.actionText}>Compartilhar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: '#007bff' }]}
                    onPress={() => navigation.navigate('MeusIngressos')}
                >
                    <Ionicons name="ticket" size={18} color="#fff" />
                    <Text style={styles.actionText}>Meus ingressos</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={styles.homeBtn}
                onPress={() =>
                    navigation.reset({ index: 0, routes: [{ name: 'HomeCliente' }] })
                }
            >
                <Text style={styles.homeBtnText}>Voltar ao início</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 15 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
    successBox: { alignItems: 'center', marginTop: 10, marginBottom: 15 },
    successTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 5 },
    successSub: { color: '#aaa', fontSize: 13, marginTop: 3 },
    warnBox: {
        flexDirection: 'row',
        backgroundColor: '#3a2e00',
        borderRadius: 8,
        padding: 10,
        marginBottom: 15,
        alignItems: 'center',
        gap: 8,
    },
    warnText: { color: '#ffc107', fontSize: 12, flex: 1 },
    ticket: {
        backgroundColor: '#1e1e1e',
        borderRadius: 14,
        marginBottom: 20,
        overflow: 'hidden',
    },
    notchRow: { flexDirection: 'row', justifyContent: 'space-between' },
    notchLeft: {
        width: 20,
        height: 20,
        backgroundColor: '#121212',
        borderBottomRightRadius: 20,
    },
    notchRight: {
        width: 20,
        height: 20,
        backgroundColor: '#121212',
        borderBottomLeftRadius: 20,
    },
    ticketContent: { padding: 18, paddingTop: 5 },
    ticketLabel: { color: '#888', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
    ticketFilme: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginTop: 4, marginBottom: 15 },
    ticketGrid: { flexDirection: 'row', justifyContent: 'space-between' },
    ticketCell: { flex: 1 },
    ticketValue: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 4 },
    dashedLine: {
        height: 1,
        backgroundColor: 'transparent',
        borderTopWidth: 1,
        borderTopColor: '#444',
        borderStyle: 'dashed',
        marginVertical: 15,
    },
    linhaAssento: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    bullet: {
        backgroundColor: '#e50914',
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginRight: 10,
        minWidth: 38,
        alignItems: 'center',
    },
    bulletText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
    linhaText: { color: '#fff', flex: 1, fontSize: 13 },
    linhaPreco: { color: '#28a745', fontWeight: 'bold', fontSize: 13 },
    linhaTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#000',
        padding: 12,
        borderRadius: 8,
    },
    totalLabel: { color: '#888', fontWeight: 'bold' },
    totalValor: { color: '#28a745', fontSize: 20, fontWeight: 'bold' },
    metaText: { color: '#aaa', fontSize: 12 },
    ticketFooter: {
        backgroundColor: '#000',
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    codigo: { color: '#aaa', fontSize: 12, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    statusText: { color: '#000', fontSize: 10, fontWeight: 'bold' },
    actionsBox: { flexDirection: 'row', gap: 10, marginBottom: 10 },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: '#28a745',
        padding: 12,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },
    actionText: { color: '#fff', fontWeight: 'bold' },
    homeBtn: { padding: 15, alignItems: 'center' },
    homeBtnText: { color: '#aaa', fontWeight: 'bold' },
});
