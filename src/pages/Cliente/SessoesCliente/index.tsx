import React, { useCallback, useState } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { listarSessoes } from '../../../services/SessaoService';

export const SessoesCliente = ({ route, navigation }: any) => {
    const filmeId: number | undefined = route?.params?.filmeId;
    const titulo: string = route?.params?.titulo || 'Sessões';

    const [sessoes, setSessoes] = useState<any[]>([]);
    const [carregando, setCarregando] = useState(true);

    useFocusEffect(
        useCallback(() => {
            carregar();
        }, []),
    );

    const carregar = async () => {
        try {
            setCarregando(true);
            const todas = await listarSessoes();
            const filtradas = filmeId
                ? todas.filter((s: any) => s.filmeId === filmeId)
                : todas;
            const futuras = filtradas
                .filter((s: any) => new Date(s.dataHorario).getTime() >= Date.now() - 1000 * 60 * 30)
                .sort(
                    (a: any, b: any) =>
                        new Date(a.dataHorario).getTime() - new Date(b.dataHorario).getTime(),
                );
            setSessoes(futuras);
        } catch (error: any) {
            Alert.alert('Erro', 'Não foi possível carregar as sessões.');
        } finally {
            setCarregando(false);
        }
    };

    const formatarData = (iso: string) => {
        const d = new Date(iso);
        const dia = d.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
        const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        return { dia, hora };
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
                <Text style={styles.title}>{titulo}</Text>
                <Text style={styles.subtitle}>Escolha a sessão para comprar seu ingresso</Text>
            </View>

            {sessoes.length === 0 ? (
                <View style={styles.empty}>
                    <Ionicons name="calendar-outline" size={60} color="#444" />
                    <Text style={styles.emptyText}>
                        Nenhuma sessão programada para este filme
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={sessoes}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={{ padding: 15 }}
                    renderItem={({ item }) => {
                        const { dia, hora } = formatarData(item.dataHorario);
                        return (
                            <TouchableOpacity
                                style={styles.card}
                                onPress={() =>
                                    navigation.navigate('Compra', { sessaoId: item.id })
                                }
                            >
                                <View style={styles.dateBox}>
                                    <Text style={styles.dateHora}>{hora}</Text>
                                    <Text style={styles.dateDia}>{dia}</Text>
                                </View>

                                <View style={styles.info}>
                                    <View style={styles.row}>
                                        <Ionicons name="business" size={14} color="#aaa" />
                                        <Text style={styles.metaText}>
                                            Sala {item.sala?.numero || item.salaId}
                                        </Text>
                                    </View>
                                    <View style={styles.row}>
                                        <Ionicons name="cash" size={14} color="#28a745" />
                                        <Text style={styles.preco}>
                                            R$ {Number(item.valorIngresso).toFixed(2)}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.cta}>
                                    <Text style={styles.ctaText}>COMPRAR</Text>
                                    <Ionicons name="chevron-forward" size={18} color="#fff" />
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
    headerBox: { padding: 20, paddingBottom: 10 },
    title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    subtitle: { color: '#aaa', fontSize: 13, marginTop: 4 },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { color: '#666', marginTop: 10, textAlign: 'center', paddingHorizontal: 40 },
    card: {
        backgroundColor: '#1e1e1e',
        borderRadius: 12,
        padding: 15,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderLeftWidth: 4,
        borderLeftColor: '#e50914',
    },
    dateBox: {
        backgroundColor: '#000',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginRight: 15,
        minWidth: 80,
    },
    dateHora: { color: '#e50914', fontSize: 20, fontWeight: 'bold' },
    dateDia: { color: '#aaa', fontSize: 11, marginTop: 2 },
    info: { flex: 1 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 },
    metaText: { color: '#aaa', fontSize: 13 },
    preco: { color: '#28a745', fontSize: 15, fontWeight: 'bold' },
    cta: {
        backgroundColor: '#e50914',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    ctaText: { color: '#fff', fontWeight: 'bold', fontSize: 11 },
});
