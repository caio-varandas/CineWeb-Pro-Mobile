import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    TextInput,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { adicionarLocal, sincronizarPedido } from '../../../services/IngressoStorage';

type Metodo = 'CARTAO' | 'PIX' | 'DINHEIRO';

export const Pagamento = ({ route, navigation }: any) => {
    const params = route?.params || {};
    const {
        sessaoId,
        filmeTitulo,
        salaNumero,
        dataHorario,
        ingressos = [],
        lanches = [],
        valorTotal = 0,
    } = params;

    const [metodo, setMetodo] = useState<Metodo>('PIX');
    const [numeroCartao, setNumeroCartao] = useState('');
    const [validade, setValidade] = useState('');
    const [cvv, setCvv] = useState('');
    const [nome, setNome] = useState('');
    const [processando, setProcessando] = useState(false);

    const validar = (): string | null => {
        if (metodo === 'CARTAO') {
            if (numeroCartao.replace(/\s/g, '').length < 13) return 'Número do cartão inválido';
            if (!validade.match(/^\d{2}\/\d{2}$/)) return 'Validade no formato MM/AA';
            if (cvv.length < 3) return 'CVV inválido';
            if (!nome.trim()) return 'Nome do titular obrigatório';
        }
        return null;
    };

    const formatarCartao = (v: string) => {
        const apenasNumeros = v.replace(/\D/g, '').slice(0, 16);
        return apenasNumeros.replace(/(\d{4})(?=\d)/g, '$1 ');
    };

    const formatarValidade = (v: string) => {
        const apenasNumeros = v.replace(/\D/g, '').slice(0, 4);
        if (apenasNumeros.length >= 3) return `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2)}`;
        return apenasNumeros;
    };

    const confirmarPagamento = async () => {
        const erro = validar();
        if (erro) return Alert.alert('Aviso', erro);

        try {
            setProcessando(true);

            // 1) Salva localmente PRIMEIRO (offline-first)
            const ingressoLocal = await adicionarLocal({
                sessaoId,
                valorTotal,
                filmeTitulo,
                salaNumero,
                dataHorario,
                ingressos,
                lanches,
            });

            // 2) Tenta subir no backend
            let erroSync: string | null = null;
            try {
                await sincronizarPedido(ingressoLocal);
            } catch (e: any) {
                erroSync = e?.message || 'erro desconhecido';
            }

            // Pequena espera para "simular" pagamento
            await new Promise((r) => setTimeout(r, 600));

            navigation.replace('Comprovante', {
                localId: ingressoLocal.localId,
                metodoPagamento: metodo,
                aviso: erroSync
                    ? 'Pagamento aprovado. O comprovante foi salvo localmente e será sincronizado quando houver conexão.'
                    : null,
            });
        } catch (error: any) {
            Alert.alert('Erro', error.message || 'Falha ao processar pagamento.');
        } finally {
            setProcessando(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.resumoBox}>
                <Text style={styles.resumoTitle}>Resumo do pedido</Text>
                <Text style={styles.filmeNome}>{filmeTitulo}</Text>
                <Text style={styles.metaText}>Sala {salaNumero}</Text>
                <Text style={styles.metaText}>
                    {ingressos.length} ingresso(s){' '}
                    {lanches.length > 0 ? `· ${lanches.length} item(ns) na bombonière` : ''}
                </Text>
                <View style={styles.divider} />
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>TOTAL</Text>
                    <Text style={styles.totalValue}>R$ {Number(valorTotal).toFixed(2)}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Forma de pagamento</Text>

                <View style={styles.metodosRow}>
                    <MetodoButton
                        ativo={metodo === 'PIX'}
                        onPress={() => setMetodo('PIX')}
                        icon="qr-code"
                        label="PIX"
                    />
                    <MetodoButton
                        ativo={metodo === 'CARTAO'}
                        onPress={() => setMetodo('CARTAO')}
                        icon="card"
                        label="Cartão"
                    />
                    <MetodoButton
                        ativo={metodo === 'DINHEIRO'}
                        onPress={() => setMetodo('DINHEIRO')}
                        icon="cash"
                        label="Dinheiro"
                    />
                </View>

                {metodo === 'CARTAO' && (
                    <View style={{ marginTop: 15 }}>
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Número do cartão</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0000 0000 0000 0000"
                                placeholderTextColor="#666"
                                keyboardType="numeric"
                                value={numeroCartao}
                                onChangeText={(t) => setNumeroCartao(formatarCartao(t))}
                                maxLength={19}
                            />
                        </View>
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            <View style={[styles.formGroup, { flex: 1 }]}>
                                <Text style={styles.label}>Validade</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="MM/AA"
                                    placeholderTextColor="#666"
                                    keyboardType="numeric"
                                    value={validade}
                                    onChangeText={(t) => setValidade(formatarValidade(t))}
                                    maxLength={5}
                                />
                            </View>
                            <View style={[styles.formGroup, { flex: 1 }]}>
                                <Text style={styles.label}>CVV</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="123"
                                    placeholderTextColor="#666"
                                    keyboardType="numeric"
                                    value={cvv}
                                    onChangeText={(t) => setCvv(t.replace(/\D/g, '').slice(0, 4))}
                                    maxLength={4}
                                    secureTextEntry
                                />
                            </View>
                        </View>
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Nome do titular</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Como impresso no cartão"
                                placeholderTextColor="#666"
                                value={nome}
                                onChangeText={setNome}
                                autoCapitalize="characters"
                            />
                        </View>
                    </View>
                )}

                {metodo === 'PIX' && (
                    <View style={styles.pixBox}>
                        <Ionicons name="qr-code" size={80} color="#fff" />
                        <Text style={styles.pixCode}>cineweb-{sessaoId}-{Date.now()}</Text>
                        <Text style={styles.pixDica}>
                            Em um app real, este QR code apareceria aqui.{'\n'}Toque em confirmar para
                            simular o pagamento.
                        </Text>
                    </View>
                )}

                {metodo === 'DINHEIRO' && (
                    <View style={styles.dinheiroBox}>
                        <Ionicons name="cash-outline" size={50} color="#28a745" />
                        <Text style={styles.dinheiroText}>
                            Pague no balcão ao retirar os ingressos.
                        </Text>
                    </View>
                )}
            </View>

            <TouchableOpacity
                style={[styles.confirmBtn, processando && { opacity: 0.6 }]}
                onPress={confirmarPagamento}
                disabled={processando}
            >
                {processando ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <>
                        <Ionicons name="checkmark-circle" size={22} color="#fff" />
                        <Text style={styles.confirmBtnText}>
                            Confirmar pagamento — R$ {Number(valorTotal).toFixed(2)}
                        </Text>
                    </>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
};

const MetodoButton = ({ ativo, onPress, icon, label }: any) => (
    <TouchableOpacity
        style={[styles.metodoBtn, ativo && styles.metodoBtnAtivo]}
        onPress={onPress}
    >
        <Ionicons name={icon} size={28} color={ativo ? '#fff' : '#aaa'} />
        <Text style={[styles.metodoLabel, ativo && { color: '#fff' }]}>{label}</Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 15 },
    resumoBox: {
        backgroundColor: '#000',
        borderRadius: 12,
        padding: 18,
        marginTop: 10,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#e50914',
    },
    resumoTitle: { color: '#888', fontSize: 11, fontWeight: 'bold', marginBottom: 8 },
    filmeNome: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    metaText: { color: '#aaa', fontSize: 13, marginTop: 3 },
    divider: { height: 1, backgroundColor: '#333', marginVertical: 12 },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    totalLabel: { color: '#888', fontWeight: 'bold' },
    totalValue: { color: '#28a745', fontSize: 22, fontWeight: 'bold' },
    section: { backgroundColor: '#1e1e1e', borderRadius: 12, padding: 15, marginBottom: 20 },
    sectionTitle: {
        color: '#e50914',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        paddingBottom: 8,
    },
    metodosRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
    metodoBtn: {
        flex: 1,
        backgroundColor: '#000',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
    },
    metodoBtnAtivo: { backgroundColor: '#e50914', borderColor: '#e50914' },
    metodoLabel: { color: '#aaa', fontSize: 12, fontWeight: 'bold', marginTop: 5 },
    formGroup: { marginBottom: 12 },
    label: { color: '#fff', marginBottom: 5, fontSize: 13 },
    input: {
        backgroundColor: '#000',
        color: '#fff',
        padding: 12,
        borderRadius: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#e50914',
    },
    pixBox: { alignItems: 'center', marginTop: 15, paddingVertical: 20 },
    pixCode: { color: '#e50914', fontWeight: 'bold', marginTop: 10, fontSize: 12 },
    pixDica: { color: '#aaa', textAlign: 'center', fontSize: 12, marginTop: 10 },
    dinheiroBox: { alignItems: 'center', marginTop: 15, paddingVertical: 20 },
    dinheiroText: { color: '#fff', marginTop: 10, textAlign: 'center' },
    confirmBtn: {
        flexDirection: 'row',
        backgroundColor: '#28a745',
        padding: 16,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    confirmBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
