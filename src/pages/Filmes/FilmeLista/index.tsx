import React, { useState, useCallback } from "react";
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { listarFilmes, removerFilme } from "../../../services/FilmeService";
import { IFilme } from "../../../models/Filme";

export const FilmeLista = ({ navigation }: any) => {
    const [filmes, setFilmes] = useState<IFilme[]>([]);
    const [carregando, setCarregando] = useState(true);

    useFocusEffect(
        useCallback(() => {
            carregarFilmes();
        }, [])
    );

    const carregarFilmes = async () => {
        try {
            console.log("Buscando filmes da API...");
            const dados = await listarFilmes();
            setFilmes(dados);
            setCarregando(false);
        } catch (error) {
            console.error("Erro ao listar:", error);
            setCarregando(false);
        }
    };

    const handleDelete = async (id: any) => {
    console.log("🔴 CLICOU NA LIXEIRA! O ID DO FILME É:", id);

    const executarExclusao = async () => {
        console.log("🟡 ENVIANDO PARA A API...");
        try {
            await removerFilme(id);
            console.log("🟢 DELETADO COM SUCESSO!");
            setFilmes(prev => prev.filter(f => f.id !== id));
        } catch (error) {
            console.error("❌ ERRO NA API:", error);
            Alert.alert("Erro", "Não foi possível excluir.");
        }
    };

    //se estiver na web
    if (typeof window !== 'undefined' && window.confirm) {
        const confirmou = window.confirm("Tem certeza que deseja excluir este filme?");
        if (confirmou) {
            await executarExclusao();
        }
    } else {
        //se estiver no celular
        Alert.alert(
            "Excluir Filme",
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
                <Text style={styles.title}>Catálogo de Filmes</Text>
                <TouchableOpacity 
                    style={styles.addButton}
                    onPress={() => navigation.navigate('FilmeCadastro')}
                >
                    <Text style={styles.addButtonText}>+ Novo</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={filmes}
                keyExtractor={(item) => item.id!.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View style={styles.cardInfo}>
                            <Text style={styles.filmeTitle}>{item.titulo}</Text>
                            <Text style={styles.filmeText}>Duração: {item.duracao} min</Text>
                            <Text style={styles.filmeText}>Classificação: {item.classificacaoEtaria}</Text>
                        </View>
                        
                        <View style={styles.actions}>
                            <TouchableOpacity 
                                style={styles.editButton}
                                onPress={() => navigation.navigate('FilmeCadastro', { id: item.id })}
                            >
                                <Text style={styles.actionText}>Editar</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                style={styles.deleteButton}
                                onPress={() => item.id && handleDelete(item.id)}
                            >
                                <Text style={styles.actionText}>Excluir</Text>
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
    card: { backgroundColor: '#1e1e1e', borderRadius: 8, padding: 15, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardInfo: { flex: 1 },
    filmeTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
    filmeText: { color: '#aaa', fontSize: 14 },
    actions: { flexDirection: 'column', gap: 10 },
    editButton: { backgroundColor: '#ffc107', padding: 8, borderRadius: 5, alignItems: 'center' },
    deleteButton: { backgroundColor: '#dc3545', padding: 8, borderRadius: 5, alignItems: 'center' },
    actionText: { color: '#000', fontWeight: 'bold', fontSize: 12 }
});