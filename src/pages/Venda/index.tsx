import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { ISessao } from "../../models/Sessao";
import { IFilme } from "../../models/Filme";
import { ISala } from "../../models/Sala";
import { ILanche } from "../../models/Lanche";
import { getSessaoPorId } from "../../services/SessaoService";
import { getFilmePorId } from "../../services/FilmeService";
import { getSalaPorId } from "../../services/SalaService";
import { comprarIngresso, getIngressosPorSessao } from "../../services/IngressoService";
import { listarLanches } from "../../services/LancheService";

export const Venda = ({ route, navigation }: any) => {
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

    useEffect(() => {
        console.log("ID da Sessão recebido:", sessaoId);
        if (sessaoId) {
            carregarDados(sessaoId);
        } else {
            console.warn("⚠️ Nenhum ID de sessão foi passado na rota!");
            Alert.alert("Erro", "Sessão não encontrada.");
            navigation.goBack();
        }
    }, [sessaoId]);

    const carregarDados = async (id: number) => {
        try {
            console.log("Buscando dados da sessão...");
            const sessaoRes = await getSessaoPorId(id);
            
            console.log("Buscando filme, sala, lanches e ingressos...");
            
            const [filmeRes, salaRes, lanchesRes, vendidos] = await Promise.all([
                getFilmePorId(sessaoRes.filmeId),
                getSalaPorId(sessaoRes.salaId),
                listarLanches().catch(() => []),
                getIngressosPorSessao(id).catch(() => [])
            ]);

            const lanchesGarantidos = Array.isArray(lanchesRes) ? lanchesRes : [];
            const vendidosGarantidos = Array.isArray(vendidos) ? vendidos : [];

            const capacidade = Number((salaRes as any).capacity || salaRes.capacidade || (salaRes as any).numeroAssentos || 40);
            
            const COLUNAS = 8;
            const LINHAS = Math.ceil(capacidade / COLUNAS);
            const matriz: number[][] = [];
            let contadorCadeiras = 0;

            for (let i = 0; i < LINHAS; i++) {
                const linha = [];
                for (let j = 0; j < COLUNAS; j++) {
                    if (contadorCadeiras < capacidade) {
                        linha.push(0);
                        contadorCadeiras++;
                    } else {
                        linha.push(-1);
                    }
                }
                matriz.push(linha);
            }

            if (vendidosGarantidos.length > 0) {
                vendidosGarantidos.forEach((ing: any) => {
                    const listaAssentos = ing.assentosDetalhadados 
                        ? ing.assentosDetalhadados.map((a: any) => a.posicao) 
                        : [];

                    listaAssentos.forEach((pos: string) => {
                        const [r, c] = pos.split('-').map(Number);
                        if (matriz[r] && matriz[r][c] !== -1) {
                            matriz[r][c] = 1; // Ocupado
                        }
                    });
                });
            }

            setSessao(sessaoRes);
            setFilme(filmeRes);
            setSala(salaRes);
            
            setLanchesDisponiveis(lanchesGarantidos);
            setMapaAssentos(matriz);
            setCarregando(false);
        } catch (error) {
            console.error("❌ ERRO GRAVE NO CARREGAMENTO:", error);
            Alert.alert("Erro", "Falha ao carregar dados da sessão principal.");
            navigation.goBack();
        }
    };

    const toggleAssento = (linha: number, coluna: number) => {
        if (mapaAssentos[linha][coluna] === 1) return;

        const id = `${linha}-${coluna}`;
        const novoMapa = mapaAssentos.map(r => [...r]);

        if (selecionados.includes(id)) {
            novoMapa[linha][coluna] = 0;
            setSelecionados(prev => prev.filter(x => x !== id));
            
            const novosTipos = { ...tiposIngresso };
            delete novosTipos[id];
            setTiposIngresso(novosTipos);
        } else {
            novoMapa[linha][coluna] = 2;
            setSelecionados(prev => [...prev, id]);
            setTiposIngresso(prev => ({ ...prev, [id]: 'INTEIRA' }));
        }
        setMapaAssentos(novoMapa);
    };

    const mudarTipoIngresso = (assentoId: string, tipo: 'INTEIRA' | 'MEIA') => {
        setTiposIngresso(prev => ({ ...prev, [assentoId]: tipo }));
    };

    const alterarQtdLanche = (lancheId: number, delta: number) => {
        setCarrinhoLanches(prev => {
            const atual = prev[lancheId] || 0;
            const novaQtd = atual + delta;
            if (novaQtd <= 0) {
                const copia = { ...prev };
                delete copia[lancheId];
                return copia;
            }
            return { ...prev, [lancheId]: novaQtd };
        });
    };

    const calcularTotal = () => {
        if (!sessao) return 0;
        let total = 0;
        
        const precoInteira = Number(sessao.valorIngresso);
        const precoMeia = precoInteira / 2;

        selecionados.forEach(id => {
            total += tiposIngresso[id] === 'MEIA' ? precoMeia : precoInteira;
        });
        
        Object.entries(carrinhoLanches).forEach(([idStr, qtd]) => {
            const id = Number(idStr);
            const lanche = lanchesDisponiveis.find(s => s.id === id);
            if (lanche) total += Number(lanche.preco) * qtd;
        });
        return total;
    };

    const finalizarCompra = async () => {
        if (selecionados.length === 0) return Alert.alert("Atenção", "Selecione pelo menos um assento!");

        try {
            const assentosFinais = selecionados.map(pos => ({
                posicao: pos,
                tipo: tiposIngresso[pos]
            }));

            const lanchesFinais = Object.entries(carrinhoLanches).map(([id, qtd]) => {
                const s = lanchesDisponiveis.find(ln => ln.id === Number(id));
                return { 
                    lancheId: id, 
                    nome: s?.nome || 'Item', 
                    precoUnitario: s?.preco || 0,
                    quantidade: qtd 
                };
            });

            await comprarIngresso({
                sessaoId: sessao!.id!,
                assentosDetalhadados: assentosFinais,
                lanches: lanchesFinais,
                valorTotal: calcularTotal(),
                dataCompra: new Date()
            });

            Alert.alert("Sucesso!", "Compra realizada com sucesso!");
            navigation.navigate("SessaoLista");
        } catch (error) {
            console.error("Erro ao comprar:", error);
            Alert.alert("Erro", "Falha ao finalizar o pedido.");
        }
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
                                    if (status === -1) {
                                        return <View key={`vazio-${i}-${j}`} style={styles.seatGhost} />;
                                    }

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
                                            key={`seat-${i}-${j}`}
                                            style={[styles.seat, seatStyle]}
                                            onPress={() => toggleAssento(i, j)}
                                            disabled={status === 1}
                                        >
                                            <Text style={textStyle}>{status === 1 ? 'X' : label}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        ))}
                    </View>
                </ScrollView>

                <View style={styles.legendContainer}>
                    <View style={styles.legendItem}><View style={[styles.legendBox, styles.seatFree]} /><Text style={styles.legendText}>Livre</Text></View>
                    <View style={styles.legendItem}><View style={[styles.legendBox, styles.seatSelected]} /><Text style={styles.legendText}>Selecionado</Text></View>
                    <View style={styles.legendItem}><View style={[styles.legendBox, styles.seatOccupied]} /><Text style={styles.legendText}>Ocupado</Text></View>
                </View>
            </View>

            {selecionados.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Tipos de Ingresso</Text>
                    {selecionados.map(id => {
                        const [r, c] = id.split('-').map(Number);
                        const label = `${String.fromCharCode(65 + r)}${c + 1}`;
                        const isMeia = tiposIngresso[id] === 'MEIA';
                        const preco = isMeia ? Number(sessao.valorIngresso) / 2 : Number(sessao.valorIngresso);

                        return (
                            <View key={id} style={styles.ticketItem}>
                                <Text style={styles.ticketSeatText}>Assento {label}</Text>
                                <View style={styles.ticketTypeSelector}>
                                    <TouchableOpacity 
                                        style={[styles.typeBtn, !isMeia && styles.typeBtnActive]}
                                        onPress={() => mudarTipoIngresso(id, 'INTEIRA')}
                                    >
                                        <Text style={!isMeia ? styles.typeBtnTextActive : styles.typeBtnText}>Inteira</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={[styles.typeBtn, isMeia && styles.typeBtnActive]}
                                        onPress={() => mudarTipoIngresso(id, 'MEIA')}
                                    >
                                        <Text style={isMeia ? styles.typeBtnTextActive : styles.typeBtnText}>Meia</Text>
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
                {lanchesDisponiveis?.map(lanche => (
                    <View key={lanche.id} style={styles.snackItem}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.snackName}>{lanche.nome}</Text>
                            <Text style={styles.snackPrice}>R$ {Number(lanche.preco).toFixed(2)}</Text>
                        </View>
                        <View style={styles.snackControls}>
                            <TouchableOpacity style={styles.snackBtn} onPress={() => alterarQtdLanche(lanche.id!, -1)}>
                                <Text style={styles.snackBtnText}>-</Text>
                            </TouchableOpacity>
                            <Text style={styles.snackQtd}>{carrinhoLanches[lanche.id!] || 0}</Text>
                            <TouchableOpacity style={styles.snackBtn} onPress={() => alterarQtdLanche(lanche.id!, 1)}>
                                <Text style={styles.snackBtnText}>+</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ))}
            </View>

            <View style={styles.checkoutBox}>
                <View style={styles.checkoutHeader}>
                    <Text style={styles.checkoutTotalLabel}>TOTAL DO PEDIDO</Text>
                    <Text style={styles.checkoutTotalValue}>R$ {calcularTotal().toFixed(2)}</Text>
                </View>
                <TouchableOpacity style={styles.checkoutButton} onPress={finalizarCompra}>
                    <Ionicons name="cart" size={20} color="#fff" style={{ marginRight: 10 }} />
                    <Text style={styles.checkoutButtonText}>Finalizar Compra</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 15 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginTop: 20 },
    headerSubtitle: { fontSize: 16, color: '#aaa', textAlign: 'center', marginBottom: 20 },
    section: { backgroundColor: '#1e1e1e', borderRadius: 12, padding: 15, marginBottom: 20 },
    sectionTitle: { color: '#e50914', fontSize: 18, fontWeight: 'bold', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#333', paddingBottom: 8 },
    screenIndicator: { backgroundColor: '#444', paddingVertical: 5, borderRadius: 8, alignItems: 'center', marginBottom: 20, marginHorizontal: 20 },
    screenText: { color: '#fff', fontSize: 12, fontWeight: 'bold', letterSpacing: 5 },
    seatMap: { alignItems: 'center' },
    seatRow: { flexDirection: 'row', marginBottom: 10, justifyContent: 'center' },
    seat: { width: 35, height: 35, borderRadius: 6, justifyContent: 'center', alignItems: 'center', marginHorizontal: 4 },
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
    ticketItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#000', padding: 12, borderRadius: 8, marginBottom: 10 },
    ticketSeatText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    ticketTypeSelector: { flexDirection: 'row', backgroundColor: '#222', borderRadius: 6, overflow: 'hidden' },
    typeBtn: { paddingVertical: 6, paddingHorizontal: 12 },
    typeBtnActive: { backgroundColor: '#007bff' },
    typeBtnText: { color: '#aaa', fontSize: 12 },
    typeBtnTextActive: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    ticketPrice: { color: '#4caf50', fontWeight: 'bold', fontSize: 16, width: 80, textAlign: 'right' },
    snackItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#333', paddingVertical: 12 },
    snackName: { color: '#fff', fontSize: 16 },
    snackPrice: { color: '#888', fontSize: 14, marginTop: 4 },
    snackControls: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#000', borderRadius: 8, padding: 4 },
    snackBtn: { width: 30, height: 30, backgroundColor: '#333', borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
    snackBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    snackQtd: { color: '#fff', width: 30, textAlign: 'center', fontWeight: 'bold' },
    checkoutBox: { backgroundColor: '#000', borderRadius: 12, padding: 20, marginTop: 10, borderWidth: 1, borderColor: '#333' },
    checkoutHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    checkoutTotalLabel: { color: '#888', fontWeight: 'bold' },
    checkoutTotalValue: { color: '#28a745', fontSize: 24, fontWeight: 'bold' },
    checkoutButton: { flexDirection: 'row', backgroundColor: '#28a745', paddingVertical: 15, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
    checkoutButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});