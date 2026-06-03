import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
    IngressoLocal,
    listarLocais,
    sincronizarTudo,
} from '../../../services/IngressoStorage';

export const MeusIngressos = ({ navigation }: any) => {
    const [ingressos, setIngressos] = useState<IngressoLocal[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [sincronizando, setSincronizando] = useState(false);

    useFocusEffect(
        useCallback(() => {
            carregar();
        }, []),
    );

    const carregar = async () => {
        try {
            setCarregando(true);
            const dados = await listarLocais();
            setIngressos(dados);
        } finally {
            setCarregando(false);
        }
    };

    const sincronizar = async () => {
        try {
            setSincronizando(true);
            const res = await sincronizarTudo();
            Alert.alert(
                'Sincronização concluída',
                [
                    `Pendentes: ${res.pendentes}`,
                    `Enviados ao servidor: ${res.sincronizados}`,
                    `Falhas: ${res.falhas}`,
                    `Baixados do servidor: ${res.baixados}`,
                ].join('\n'),
            );
            await carregar();
        } catch (error: any) {
            Alert.alert('Erro', error.message || 'Falha ao sincronizar.');
        } finally {
            setSincronizando(false);
        }
    };

    const formatarData = (iso?: string) => {
        if (!iso) return '—';
        const d = new Date(iso);
        return `${d.toLocaleDateString('pt-BR')} ${d.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
        })}`;
    };

    if (carregando) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#e50914" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.headerBox}>
                <View>
                    <Text style={styles.title}>Meus Ingressos</Text>
                    <Text style={styles.subtitle}>
                        {ingressos.length} comprovante(s) salvos no aparelho
                    </Text>
                </View>
                <TouchableOpacity
                    style={[styles.syncBtn, sincronizando && { opacity: 0.6 }]}
                    onPress={sincronizar}
                    disabled={sincronizando}
                >
                    {sincronizando ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <Ionicons name="sync" size={20} color="#fff" />
                    )}
                </TouchableOpacity>
            </View>

            {ingressos.length === 0 ? (
                <View style={styles.empty}>
                    <Ionicons name="ticket-outline" size={70} color="#444" />
                    <Text style={styles.emptyText}>Você ainda não comprou nenhum ingresso</Text>
                    <TouchableOpacity
                        style={styles.emptyBtn}
                        onPress={() => navigation.navigate('FilmesCliente')}
                    >
                        <Text style={styles.emptyBtnText}>Ver filmes em cartaz</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={ingressos}
                    keyExtractor={(item) => item.localId}
                    contentContainerStyle={{ padding: 15 }}
                    renderItem={({ item }) => {
                        const totalAssentos = item.ingressos.length;
                        const totalLanches = item.lanches.reduce(
                            (acc, l) => acc + Number(l.quantidade || 0),
                            0,
                        );
                        return (
                            <TouchableOpacity
                                style={styles.card}
                                onPress={() =>
                                    navigation.navigate('Comprovante', {
                                        localId: item.localId,
                                        metodoPagamento: '—',
                                    })
                                }
                            >
                                <View style={styles.cardHeader}>
                                    <Text style={styles.filmeTitle} numberOfLines={1}>
                                        {item.filmeTitulo || `Pedido #${item.pedidoId || ''}`}
                                    </Text>
                                    <View
                                        style={[
                                            styles.statusBadge,
                                            {
                                                backgroundColor: item.sincronizado
                                                    ? '#28a745'
                                                    : '#ffc107',
                                            },
                                        ]}
                                    >
                                        <Text style={styles.statusText}>
                                            {item.sincronizado ? 'SYNC' : 'OFFLINE'}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.metaRow}>
                                    <Ionicons name="calendar" size={13} color="#aaa" />
                                    <Text style={styles.metaText}>
                                        {formatarData(item.dataHorario)}
                                    </Text>
                                </View>

                                <View style={styles.metaRow}>
                                    <Ionicons name="business" size={13} color="#aaa" />
                                    <Text style={styles.metaText}>
                                        Sala {item.salaNumero || '—'}
                                    </Text>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.footerRow}>
                                    <Text style={styles.footerInfo}>
                                        {totalAssentos} assento(s)
                                        {totalLanches > 0 ? ` · ${totalLanches} item(s)` : ''}
                                    </Text>
                                    <Text style={styles.footerValor}>
                                        R$ {Number(item.valorTotal).toFixed(2)}
                                    </Text>
                                </View>

                                <View style={styles.verLink}>
                                    <Text style={styles.verLinkText}>Ver comprovante</Text>
                                    <Ionicons name="chevron-forward" size={14} color="#e50914" />
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
    headerBox: {
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    subtitle: { color: '#aaa', fontSize: 12, marginTop: 4 },
    syncBtn: {
        backgroundColor: '#e50914',
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
    emptyText: { color: '#666', marginTop: 10, textAlign: 'center', marginBottom: 20 },
    emptyBtn: {
        backgroundColor: '#e50914',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    emptyBtnText: { color: '#fff', fontWeight: 'bold' },
    card: {
        backgroundColor: '#1e1e1e',
        borderRadius: 12,
        padding: 15,
        marginBottom: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#e50914',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    filmeTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', flex: 1, marginRight: 10 },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
    statusText: { color: '#000', fontSize: 10, fontWeight: 'bold' },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    metaText: { color: '#aaa', fontSize: 12 },
    divider: { height: 1, backgroundColor: '#333', marginVertical: 10 },
    footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    footerInfo: { color: '#aaa', fontSize: 12 },
    footerValor: { color: '#28a745', fontSize: 16, fontWeight: 'bold' },
    verLink: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 8,
        gap: 2,
    },
    verLinkText: { color: '#e50914', fontSize: 12, fontWeight: 'bold' },
});
