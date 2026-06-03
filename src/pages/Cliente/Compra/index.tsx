import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ISessao } from '../../../models/Sessao';
import { IFilme } from '../../../models/Filme';
import { ISala } from '../../../models/Sala';
import { ILanche } from '../../../models/Lanche';
import { getSessaoPorId } from '../../../services/SessaoService';
import { getFilmePorId } from '../../../services/FilmeService';
import { getSalaPorId } from '../../../services/SalaService';
import { getIngressosPorSessao } from '../../../services/IngressoService';
import { listarLanches } from '../../../services/LancheService';

export const Compra = ({ route, navigation }: any) => {
    const sessaoId = route?.params?.sessaoId;

    const [sessao, setSessao] = useState<ISessao>();
    const [filme, setFilme] = useState<IFilme>();
    const [sala, setSala] = useState<ISala>();
    const [lanchesDisponiveis, setLanchesDisponiveis] = useState<ILanche[]>([]);

    const [mapaAssentos, setMapaAssentos] = useState<number[][]>([]);
    const [selecionados, setSelecionados] = useState<string[]>([]);
    const [tiposIngresso, setTiposIngresso] = useState<Record<string, 'INTEIRA' | 'MEIA'>>({});
    const [carrinhoLanches, setCarrinhoLanches] = useState<Record<string, number>>({});
    const [carregando, setCarregando] = useState(true);

    useFocusEffect(
        useCallback(() => {
            if (sessaoId) carregarDados(sessaoId);
        }, []),
    );

    const carregarDados = async (id: number) => {
        try {
            const sessaoRes = await getSessaoPorId(id);
            const [filmeRes, salaRes, lanchesRes, vendidos] = await Promise.all([
                getFilmePorId(sessaoRes.filmeId),
                getSalaPorId(sessaoRes.salaId),
                listarLanches().catch(() => []),
                getIngressosPorSessao(id).catch(() => []),
            ]);

            const lanchesGarantidos = Array.isArray(lanchesRes) ? lanchesRes : [];
            const vendidosGarantidos = Array.isArray(vendidos) ? vendidos : [];

            const capacidade = Number(
                (salaRes as any).capacity ||
                    salaRes.capacidade ||
                    (salaRes as any).numeroAssentos ||
                    40,
            );

            const COLUNAS = 8;
            const LINHAS = Math.ceil(capacidade / COLUNAS);
            const matriz: number[][] = [];
            let contador = 0;

            for (let i = 0; i < LINHAS; i++) {
                const linha: number[] = [];
                for (let j = 0; j < COLUNAS; j++) {
                    if (contador < capacidade) {
                        linha.push(0);
                        contador++;
                    } else {
                        linha.push(-1);
                    }
                }
                matriz.push(linha);
            }

            vendidosGarantidos.forEach((ing: any) => {
                if (ing.posicao) {
                    const [r, c] = ing.posicao.split('-').map(Number);
                    if (matriz[r] && matriz[r][c] !== -1) matriz[r][c] = 1;
                }
            });

            setSessao(sessaoRes);
            setFilme(filmeRes);
            setSala(salaRes);
            setLanchesDisponiveis(lanchesGarantidos);
            setMapaAssentos(matriz);
        } catch (error) {
            Alert.alert('Erro', 'Falha ao carregar dados da sessão.');
            navigation.goBack();
        } finally {
            setCarregando(false);
        }
    };

    const toggleAssento = (linha: number, coluna: number) => {
        if (mapaAssentos[linha][coluna] === 1) return;
        const id = `${linha}-${coluna}`;
        const novoMapa = mapaAssentos.map((r) => [...r]);

        if (selecionados.includes(id)) {
            novoMapa[linha][coluna] = 0;
            setSelecionados((prev) => prev.filter((x) => x !== id));
            const novos = { ...tiposIngresso };
            delete novos[id];
            setTiposIngresso(novos);
        } else {
            novoMapa[linha][coluna] = 2;
            setSelecionados((prev) => [...prev, id]);
            setTiposIngresso((prev) => ({ ...prev, [id]: 'INTEIRA' }));
        }
        setMapaAssentos(novoMapa);
    };

    const mudarTipo = (id: string, tipo: 'INTEIRA' | 'MEIA') =>
        setTiposIngresso((prev) => ({ ...prev, [id]: tipo }));

    const alterarQtdLanche = (lancheId: number, delta: number) => {
        setCarrinhoLanches((prev) => {
            const atual = prev[lancheId] || 0;
            const nova = atual + delta;
            if (nova <= 0) {
                const copia = { ...prev };
                delete copia[lancheId];
                return copia;
            }
            return { ...prev, [lancheId]: nova };
        });
    };

    const calcularTotal = () => {
        if (!sessao) return 0;
        let total = 0;
        const precoInteira = Number(sessao.valorIngresso);
        const precoMeia = precoInteira / 2;

        selecionados.forEach((id) => {
            total += tiposIngresso[id] === 'MEIA' ? precoMeia : precoInteira;
        });

        Object.entries(carrinhoLanches).forEach(([idStr, qtd]) => {
            const lanche = lanchesDisponiveis.find((s) => s.id === Number(idStr));
            if (lanche) total += Number(lanche.preco) * qtd;
        });

        return total;
    };

    const irParaPagamento = () => {
        if (selecionados.length === 0) {
            return Alert.alert('Atenção', 'Selecione pelo menos um assento!');
        }

        const precoInteira = Number(sessao!.valorIngresso);
        const precoMeia = precoInteira / 2;

        const assentos = selecionados.map((pos) => ({
            posicao: pos,
            tipo: tiposIngresso[pos],
            valorPago: tiposIngresso[pos] === 'MEIA' ? precoMeia : precoInteira,
        }));

        const lanchesEscolhidos = Object.entries(carrinhoLanches).map(([id, qtd]) => {
            const lanche = lanchesDisponiveis.find((l) => l.id === Number(id))!;
            return {
                lancheId: Number(id),
                nome: lanche.nome,
                quantidade: qtd,
                precoUnit: Number(lanche.preco),
            };
        });

        navigation.navigate('Pagamento', {
            sessaoId: Number(sessao!.id),
            filmeTitulo: filme!.titulo,
            salaNumero: sala!.numero,
            dataHorario: String(sessao!.dataHorario),
            ingressos: assentos,
            lanches: lanchesEscolhidos,
            valorTotal: Number(calcularTotal()),
        });
    };

    if (carregando || !sessao || !filme) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#e50914" />
                <Text style={{ color: '#fff', marginTop: 10 }}>Montando o mapa da sala...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <Text style={styles.headerTitle}>{filme.titulo}</Text>
            <Text style={styles.headerSubtitle}>Sala: {sala?.numero}</Text>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Escolha seus assentos</Text>

                <View style={styles.screenIndicator}>
                    <Text style={styles.screenText}>TELA</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.seatMap}>
                        {mapaAssentos.map((linha, i) => (
                            <View key={`linha-${i}`} style={styles.seatRow}>
                                {linha.map((status, j) => {
                                    if (status === -1)
                                        return <View key={`v-${i}-${j}`} style={styles.seatGhost} />;
                                    const label = `${String.fromCharCode(65 + i)}${j + 1}`;
                                    let seatStyle: any = styles.seatFree;
                                    let textStyle: any = styles.seatTextFree;
                                    if (status === 1) {
                                        seatStyle = styles.seatOccupied;
                                        textStyle = styles.seatTextOccupied;
                                    } else if (status === 2) {
                                        seatStyle = styles.seatSelected;
                                        textStyle = styles.seatTextSelected;
                                    }
                                    return (
                                        <TouchableOpacity
                                            key={`s-${i}-${j}`}
                                            style={[styles.seat, seatStyle]}
                                            onPress={() => toggleAssento(i, j)}
                                            disabled={status === 1}
                                        >
                                            <Text style={textStyle}>
                                                {status === 1 ? 'X' : label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        ))}
                    </View>
                </ScrollView>

                <View style={styles.legendContainer}>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendBox, styles.seatFree]} />
                        <Text style={styles.legendText}>Livre</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendBox, styles.seatSelected]} />
                        <Text style={styles.legendText}>Selecionado</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendBox, styles.seatOccupied]} />
                        <Text style={styles.legendText}>Ocupado</Text>
                    </View>
                </View>
            </View>

            {selecionados.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Tipos de Ingresso</Text>
                    {selecionados.map((id) => {
                        const [r, c] = id.split('-').map(Number);
                        const label = `${String.fromCharCode(65 + r)}${c + 1}`;
                        const isMeia = tiposIngresso[id] === 'MEIA';
                        const preco = isMeia
                            ? Number(sessao.valorIngresso) / 2
                            : Number(sessao.valorIngresso);
                        return (
                            <View key={id} style={styles.ticketItem}>
                                <Text style={styles.ticketSeatText}>Assento {label}</Text>
                                <View style={styles.ticketTypeSelector}>
                                    <TouchableOpacity
                                        style={[styles.typeBtn, !isMeia && styles.typeBtnActive]}
                                        onPress={() => mudarTipo(id, 'INTEIRA')}
                                    >
                                        <Text style={!isMeia ? styles.typeBtnTextActive : styles.typeBtnText}>
                                            Inteira
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.typeBtn, isMeia && styles.typeBtnActive]}
                                        onPress={() => mudarTipo(id, 'MEIA')}
                                    >
                                        <Text style={isMeia ? styles.typeBtnTextActive : styles.typeBtnText}>
                                            Meia
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                                <Text style={styles.ticketPrice}>R$ {preco.toFixed(2)}</Text>
                            </View>
                        );
                    })}
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Bombonière (Opcional)</Text>
                {lanchesDisponiveis.length === 0 ? (
                    <Text style={{ color: '#888', textAlign: 'center', padding: 10 }}>
                        Nenhum item disponível
                    </Text>
                ) : (
                    lanchesDisponiveis.map((lanche) => (
                        <View key={lanche.id} style={styles.snackItem}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.snackName}>{lanche.nome}</Text>
                                <Text style={styles.snackPrice}>
                                    R$ {Number(lanche.preco).toFixed(2)}
                                </Text>
                            </View>
                            <View style={styles.snackControls}>
                                <TouchableOpacity
                                    style={styles.snackBtn}
                                    onPress={() => alterarQtdLanche(lanche.id!, -1)}
                                >
                                    <Text style={styles.snackBtnText}>-</Text>
                                </TouchableOpacity>
                                <Text style={styles.snackQtd}>
                                    {carrinhoLanches[lanche.id!] || 0}
                                </Text>
                                <TouchableOpacity
                                    style={styles.snackBtn}
                                    onPress={() => alterarQtdLanche(lanche.id!, 1)}
                                >
                                    <Text style={styles.snackBtnText}>+</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </View>

            <View style={styles.checkoutBox}>
                <View style={styles.checkoutHeader}>
                    <Text style={styles.checkoutTotalLabel}>TOTAL DO PEDIDO</Text>
                    <Text style={styles.checkoutTotalValue}>
                        R$ {calcularTotal().toFixed(2)}
                    </Text>
                </View>
                <TouchableOpacity style={styles.checkoutButton} onPress={irParaPagamento}>
                    <Ionicons name="card" size={20} color="#fff" style={{ marginRight: 10 }} />
                    <Text style={styles.checkoutButtonText}>Ir para Pagamento</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 15 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
    headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginTop: 15 },
    headerSubtitle: { fontSize: 14, color: '#aaa', textAlign: 'center', marginBottom: 20 },
    section: { backgroundColor: '#1e1e1e', borderRadius: 12, padding: 15, marginBottom: 20 },
    sectionTitle: {
        color: '#e50914',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        paddingBottom: 8,
    },
    screenIndicator: {
        backgroundColor: '#444',
        paddingVertical: 5,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 20,
        marginHorizontal: 20,
    },
    screenText: { color: '#fff', fontSize: 12, fontWeight: 'bold', letterSpacing: 5 },
    seatMap: { alignItems: 'center' },
    seatRow: { flexDirection: 'row', marginBottom: 10, justifyContent: 'center' },
    seat: {
        width: 35,
        height: 35,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 4,
    },
    seatGhost: { width: 35, height: 35, marginHorizontal: 4 },
    seatFree: { backgroundColor: '#2a2a2a', borderWidth: 1, borderColor: '#555' },
    seatOccupied: { backgroundColor: '#dc3545' },
    seatSelected: { backgroundColor: '#28a745' },
    seatTextFree: { color: '#aaa', fontSize: 10 },
    seatTextOccupied: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    seatTextSelected: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    legendContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 15 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    legendBox: { width: 15, height: 15, borderRadius: 3 },
    legendText: { color: '#aaa', fontSize: 12 },
    ticketItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#000',
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
    },
    ticketSeatText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    ticketTypeSelector: {
        flexDirection: 'row',
        backgroundColor: '#222',
        borderRadius: 6,
        overflow: 'hidden',
    },
    typeBtn: { paddingVertical: 6, paddingHorizontal: 12 },
    typeBtnActive: { backgroundColor: '#007bff' },
    typeBtnText: { color: '#aaa', fontSize: 12 },
    typeBtnTextActive: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    ticketPrice: { color: '#4caf50', fontWeight: 'bold', fontSize: 16, width: 80, textAlign: 'right' },
    snackItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        paddingVertical: 12,
    },
    snackName: { color: '#fff', fontSize: 16 },
    snackPrice: { color: '#888', fontSize: 14, marginTop: 4 },
    snackControls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#000',
        borderRadius: 8,
        padding: 4,
    },
    snackBtn: {
        width: 30,
        height: 30,
        backgroundColor: '#333',
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    snackBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    snackQtd: { color: '#fff', width: 30, textAlign: 'center', fontWeight: 'bold' },
    checkoutBox: {
        backgroundColor: '#000',
        borderRadius: 12,
        padding: 20,
        marginTop: 10,
        borderWidth: 1,
        borderColor: '#333',
    },
    checkoutHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    checkoutTotalLabel: { color: '#888', fontWeight: 'bold' },
    checkoutTotalValue: { color: '#28a745', fontSize: 24, fontWeight: 'bold' },
    checkoutButton: {
        flexDirection: 'row',
        backgroundColor: '#e50914',
        paddingVertical: 15,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkoutButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
