import React, { useCallback, useState } from "react";
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { ISala } from "../../../models/Sala";
import { listarSalas, removerSala } from "../../../services/SalaService";

export const SalaLista = ({ navigation }: any) => {
    const [salas, setSalas] = useState<ISala[]>([]);
    const [carregando, setCarregando] = useState(true);

    useFocusEffect(
        useCallback(() => {
            carregarSalas();
        }, [])
    );

    const carregarSalas = async () => {
        try {
            const dados = await listarSalas();
            setSalas(dados);
            setCarregando(false);
        } catch (error) {
            console.error("Erro ao listar salas:", error);
            setCarregando(false);
        }
    };

    const handleDelete = async (id: any) => {
    const executarExclusao = async () => {
        try {
            await removerSala(id);
            setSalas(prev => prev.filter(sala => sala.id !== id));
        } catch (error) {
            console.error("Erro ao deletar sala:", error);
            Alert.alert("Erro", "Não foi possível excluir a sala. Verifique se existem sessões nela!");
        }
    };

    if (typeof window !== 'undefined' && window.confirm) {
        const confirmou = window.confirm("Tem certeza que deseja excluir esta sala?");
        if (confirmou) {
            await executarExclusao();
        }
    } else {
        Alert.alert(
            "Excluir Sala",
            "Tem certeza que deseja excluir?",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Excluir", style: "destructive", onPress: executarExclusao }
            ]
        );
    }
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
            <View style={styles.headerContainer}>
                <Text style={styles.title}>Gerenciar Salas</Text>
                <TouchableOpacity 
                    style={styles.addButton}
                    onPress={() => navigation.navigate('SalaCadastro')}
                >
                    <Text style={styles.addButtonText}>+ Nova</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={salas}
                keyExtractor={(item) => item.id!.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View style={styles.cardInfo}>
                            <Text style={styles.salaNumber}>{item.numero}</Text>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{item.capacidade} assentos</Text>
                            </View>
                        </View>
                        
                        <View style={styles.actions}>
                            <TouchableOpacity 
                                style={styles.editButton}
                                onPress={() => navigation.navigate('SalaCadastro', { id: item.id })}
                            >
                                <Ionicons name="pencil" size={16} color="#000" />
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                style={styles.deleteButton}
                                onPress={() => item.id && handleDelete(item.id)}
                            >
                                <Ionicons name="trash" size={16} color="#fff" />
                            </TouchableOpacity>
                        </View>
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
    card: { backgroundColor: '#1e1e1e', borderRadius: 8, padding: 20, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderLeftWidth: 5, borderLeftColor: '#007bff' },
    cardInfo: { flex: 1, alignItems: 'flex-start' },
    salaNumber: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
    badge: { backgroundColor: '#444', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    badgeText: { color: '#fff', fontSize: 12 },
    actions: { flexDirection: 'row', gap: 10 },
    editButton: { backgroundColor: '#ffc107', width: 40, height: 40, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
    deleteButton: { backgroundColor: '#dc3545', width: 40, height: 40, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }
});