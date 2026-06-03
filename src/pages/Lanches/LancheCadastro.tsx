import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { cadastrarLanche } from "../../services/LancheService";

export const LancheCadastro = ({ navigation }: any) => {
    const [nome, setNome] = useState("");
    const [preco, setPreco] = useState("");

    const salvar = async () => {
        try {
            const novoLanche = {
                nome,
                preco: parseFloat(preco)
            };

            console.log("Salvando lanche:", novoLanche);

             await cadastrarLanche(novoLanche);

            navigation.goBack();
        } catch (error) {
            console.error("Erro ao salvar lanche", error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Novo Lanche 🍿</Text>

            <TextInput
                placeholder="Nome do lanche"
                placeholderTextColor="#aaa"
                style={styles.input}
                value={nome}
                onChangeText={setNome}
            />

            <TextInput
                placeholder="Preço"
                placeholderTextColor="#aaa"
                style={styles.input}
                value={preco}
                onChangeText={setPreco}
                keyboardType="numeric"
            />

            <TouchableOpacity style={styles.button} onPress={salvar}>
                <Text style={styles.buttonText}>Salvar</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 20 },
    title: { color: '#fff', fontSize: 24, marginBottom: 20 },
    input: {
        backgroundColor: '#1e1e1e',
        color: '#fff',
        padding: 10,
        borderRadius: 8,
        marginBottom: 15
    },
    button: {
        backgroundColor: '#e50914',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center'
    },
    buttonText: { color: '#fff', fontWeight: 'bold' }
});