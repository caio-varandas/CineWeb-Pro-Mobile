import React, { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { listarSessoes, removerSessao } from "../../../services/SessaoService";
import { listarFilmes } from "../../../services/FilmeService";
import { listarSalas } from "../../../services/SalaService";

export const SessaoLista = ({ navigation }: any) => {
    const [sessoes, setSessoes] = useState<any[]>([]);
    const [filmes, setFilmes] = useState<any[]>([]);
    const [salas, setSalas] = useState<any[]>([]);
    const [carregando, setCarregando] = useState(true);

    useFocusEffect(
        useCallback(() => {
            carregarDados();
        }, [])
    );

    const carregarDados = async () => {
        try {
            const [listaSessoes, listaFilmes, listaSalas] = await Promise.all([
                listarSessoes(),
                listarFilmes(),
                listarSalas()
            ]);
            setSessoes(listaSessoes);
            setFilmes(listaFilmes);
            setSalas(listaSalas);
            setCarregando(false);
        } catch (error) {
            setCarregando(false);
        }
    };

    const handleDelete = async (id: number) => {
        const executar = async () => {
            try {
                await removerSessao(id);
                setSessoes(prev => prev.filter(s => s.id !== id));
            } catch (error) {
                Alert.alert("Erro", "Não foi possível excluir a sessão.");
            }
        };

        if (typeof window !== 'undefined' && window.confirm) {
            if (window.confirm("Deseja cancelar esta sessão?")) await executar();
        } else {
            Alert.alert("Cancelar Sessão", "Deseja realmente excluir?", [
                { text: "Não", style: "cancel" },
                { text: "Sim", style: "destructive", onPress: executar }
            ]);
        }
    };

    const getNomeFilme = (id: number) => filmes.find(f => f.id === id)?.titulo || "Carregando...";
    const getNumeroSala = (id: number) => salas.find(s => s.id === id)?.numero || "0";

    if (carregando) return <View style={styles.center}><ActivityIndicator size="large" color="#e50914" /></View>;

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <Text style={styles.title}>Programação</Text>
                <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('SessaoCadastro')}>
                    <Text style={styles.addButtonText}>+ Agendar</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={sessoes}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.filmeTitle}>{getNomeFilme(item.filmeId)}</Text>
                            <View style={styles.actionsTop}>
                                <TouchableOpacity onPress={() => navigation.navigate('SessaoCadastro', { id: item.id })}>
                                    <Ionicons name="pencil" size={20} color="#ffc107" />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ marginLeft: 15 }}>
                                    <Ionicons name="trash" size={20} color="#dc3545" />
                                </TouchableOpacity>
                            </View>
                        </View>
                        <Text style={styles.infoText}>Sala: {getNumeroSala(item.salaId)} | R$ {item.valorIngresso.toFixed(2)}</Text>
                        <TouchableOpacity 
                            style={styles.sellButton}
                            onPress={() => navigation.navigate('Venda', { sessaoId: item.id })}
                        >
                            <Text style={styles.sellButtonText}>Vender Ingressos</Text>
                        </TouchableOpacity>
                    </View>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 15 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
    headerContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 40 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
    addButton: { backgroundColor: '#28a745', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 5 },
    addButtonText: { color: '#fff', fontWeight: 'bold' },
    card: { backgroundColor: '#1e1e1e', borderRadius: 12, padding: 15, marginBottom: 15, borderLeftWidth: 5, borderLeftColor: '#e50914' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    actionsTop: { flexDirection: 'row' },
    filmeTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', flex: 1 },
    infoText: { color: '#aaa', marginVertical: 10 },
    sellButton: { backgroundColor: '#007bff', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 5 },
    sellButtonText: { color: '#fff', fontWeight: 'bold' }
});