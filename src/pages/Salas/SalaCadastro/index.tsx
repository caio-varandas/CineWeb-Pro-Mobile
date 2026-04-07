import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from "react-native";
import { ISala } from "../../../models/Sala";
import { cadastrarSala, atualizarSala, listarSalas } from "../../../services/SalaService";

export const SalaCadastro = ({ route, navigation }: any) => {
    const id = route?.params?.id;

    const [sala, setSala] = useState<ISala>({
        numero: '',
        capacidade: 0
    });

    useEffect(() => {
        if (id) {
            carregarSala(id);
        }
    }, [id]);

    const carregarSala = async (id: number) => {
        try {
            const todas = await listarSalas();
            const salaEncontrada = todas.find((s: ISala) => s.id === id);
            if (salaEncontrada) setSala(salaEncontrada);
        } catch (error) {
            Alert.alert("Erro", "Erro ao carregar sala");
            navigation.goBack();
        }
    };

    const handleSubmit = async () => {
        if (!sala.numero || sala.capacidade <= 0) {
            return Alert.alert("Aviso", "Preencha o número e uma capacidade válida.");
        }

        try {
            if (id) {
                await atualizarSala(sala);
                Alert.alert("Sucesso", "Sala atualizada com sucesso!");
            } else {
                await cadastrarSala(sala);
                Alert.alert("Sucesso", "Sala cadastrada com sucesso!");
            }
            navigation.goBack();
        } catch (error) {
            Alert.alert("Erro", "Erro ao salvar sala.");
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>{id ? "Editar Sala" : "Nova Sala"}</Text>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Identificação (Número/Nome da Sala)</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Ex: Sala 1, VIP, IMAX"
                    placeholderTextColor="#666"
                    value={sala.numero}
                    onChangeText={(text) => setSala({ ...sala, numero: text })}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Capacidade (Assentos)</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Ex: 50"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={sala.capacidade === 0 ? '' : sala.capacidade.toString()}
                    onChangeText={(text) => setSala({ ...sala, capacidade: Number(text) })}
                />
                <Text style={styles.helperText}>* A capacidade define o limite de vendas no sistema.</Text>
            </View>

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                <Text style={styles.submitText}>{id ? "Atualizar Sala" : "Cadastrar Sala"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Text style={styles.backText}>Cancelar</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20, marginTop: 20, textAlign: 'center' },
    formGroup: { marginBottom: 20 },
    label: { color: '#fff', marginBottom: 8, fontSize: 16 },
    input: { backgroundColor: '#1e1e1e', color: '#fff', padding: 15, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: '#007bff' },
    helperText: { color: '#888', fontSize: 12, marginTop: 8, fontStyle: 'italic' },
    submitButton: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    backButton: { backgroundColor: 'transparent', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    backText: { color: '#aaa', fontWeight: 'bold', fontSize: 16 }
});