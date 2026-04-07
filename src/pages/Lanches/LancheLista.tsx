import React, { useCallback, useState } from "react";
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { ILanche } from "../../models/Lanche";
import { cadastrarLanche, listarLanches, removerLanche } from "../../services/LancheService";

export const LancheLista = () => {
    const [lanches, setLanches] = useState<ILanche[]>([]);
    const [novoLanche, setNovoLanche] = useState({ nome: '', preco: 0 });

    useFocusEffect(
        useCallback(() => {
            carregar();
        }, [])
    );

    const carregar = async () => {
        try {
            const dados = await listarLanches();
            setLanches(dados);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSalvar = async () => {
        if (!novoLanche.nome || novoLanche.preco <= 0) {
            return Alert.alert("Aviso", "Preencha o nome e um preço válido.");
        }
        
        try {
            await cadastrarLanche(novoLanche);
            Alert.alert("Sucesso", "Produto adicionado à Bombonière!");
            setNovoLanche({ nome: '', preco: 0 });
            carregar();
        } catch (error) {
            Alert.alert("Erro", "Não foi possível salvar o lanche.");
        }
    };

    const handleDelete = async (id: number) => {
        Alert.alert(
            "Apagar produto",
            "Tem certeza que deseja apagar este item?",
            [
                { text: "Cancelar", style: "cancel" },
                { 
                    text: "Apagar", 
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await removerLanche(id);
                            setLanches(prev => prev.filter(l => l.id !== id));
                        } catch (error) {
                            Alert.alert("Erro", "Erro ao apagar o produto.");
                        }
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            
            {/* Seção 1: Formulário (Card Novo Produto) */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Novo Produto</Text>
                
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nome do Produto</Text>
                    <TextInput 
                        style={styles.input}
                        placeholder="Ex: Pipoca Grande"
                        placeholderTextColor="#666"
                        value={novoLanche.nome}
                        onChangeText={(text) => setNovoLanche({ ...novoLanche, nome: text })}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Preço (R$)</Text>
                    <TextInput 
                        style={styles.input}
                        placeholder="0.00"
                        placeholderTextColor="#666"
                        keyboardType="numeric"
                        value={novoLanche.preco === 0 ? '' : novoLanche.preco.toString()}
                        onChangeText={(text) => setNovoLanche({ ...novoLanche, preco: Number(text) })}
                    />
                </View>

                <TouchableOpacity style={styles.saveButton} onPress={handleSalvar}>
                    <Text style={styles.saveButtonText}>Adicionar à Bombonière</Text>
                </TouchableOpacity>
            </View>

            {/* Seção 2: Lista de Produtos (Tabela) */}
            <View style={[styles.card, { flex: 1, marginTop: 10 }]}>
                <Text style={styles.cardTitle}>Bombonière</Text>
                
                <View style={styles.tableHeader}>
                    <Text style={[styles.headerText, { flex: 2 }]}>Produto</Text>
                    <Text style={[styles.headerText, { flex: 1 }]}>Preço</Text>
                    <Text style={[styles.headerText, { width: 40, textAlign: 'center' }]}>Ação</Text>
                </View>

                <FlatList
                    data={lanches}
                    keyExtractor={(item) => item.id!.toString()}
                    renderItem={({ item }) => (
                        <View style={styles.tableRow}>
                            <Text style={[styles.rowText, styles.boldText, { flex: 2 }]}>{item.nome}</Text>
                            <Text style={[styles.rowText, styles.greenText, { flex: 1 }]}>
                                R$ {item.preco.toFixed(2)}
                            </Text>
                            <TouchableOpacity 
                                style={styles.deleteButton}
                                onPress={() => item.id && handleDelete(item.id)}
                            >
                                <Ionicons name="trash" size={18} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    )}
                />
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 15 },
    
    // Estilos do Card Geral
    card: { backgroundColor: '#1e1e1e', borderRadius: 12, padding: 20, marginBottom: 15, borderLeftWidth: 4, borderLeftColor: '#e50914' },
    cardTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
    
    // Estilos do Formulário
    inputGroup: { marginBottom: 15 },
    label: { color: '#aaa', marginBottom: 5, fontSize: 14 },
    input: { backgroundColor: '#2a2a2a', color: '#fff', padding: 12, borderRadius: 8 },
    saveButton: { backgroundColor: '#28a745', padding: 12, borderRadius: 8, alignItems: 'center' },
    saveButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    
    // Estilos da Tabela (Lista)
    tableHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#333', paddingBottom: 10, marginBottom: 10 },
    headerText: { color: '#888', fontWeight: 'bold', fontSize: 14 },
    tableRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#2a2a2a', paddingVertical: 12 },
    rowText: { color: '#ccc', fontSize: 14 },
    boldText: { fontWeight: 'bold', color: '#fff' },
    greenText: { color: '#4caf50', fontWeight: 'bold' },
    deleteButton: { backgroundColor: '#dc3545', width: 35, height: 35, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
});