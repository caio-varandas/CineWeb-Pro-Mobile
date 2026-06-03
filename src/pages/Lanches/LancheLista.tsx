import React, { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { useFocusEffect } from '@react-navigation/native';
import { ILanche } from "../../models/Lanche";
import { listarLanches } from "../../services/LancheService";

export const LancheLista = ({ navigation, onTotalChange, onChangeSelecionados }: any) => {
    const [lanches, setLanches] = useState<ILanche[]>([]);
    const [selecionados, setSelecionados] = useState<{ [id: number]: number }>({});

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

    const adicionar = (id: number) => {
        setSelecionados(prev => ({
            ...prev,
            [id]: (prev[id] || 0) + 1
        }));
    };

    const remover = (id: number) => {
        setSelecionados(prev => {
            const qtd = (prev[id] || 0) - 1;
            if (qtd <= 0) {
                const copia = { ...prev };
                delete copia[id];
                return copia;
            }
            return { ...prev, [id]: qtd };
        });
    };

    const calcularTotal = () => {
        const total = lanches.reduce((acc, lanche) => {
            const qtd = selecionados[lanche.id!] || 0;
            return acc + qtd * lanche.preco;
        }, 0);

        onTotalChange && onTotalChange(total);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Bombonière 🍿</Text>

            <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('LancheCadastro')}
            >
                <Text style={styles.addButtonText}>+ Adicionar Lanche</Text>
            </TouchableOpacity>

            <FlatList
                data={lanches}
                keyExtractor={(item) => item.id!.toString()}
                renderItem={({ item }) => (
                    <View style={styles.row}>
                        <View>
                            <Text style={styles.nome}>{item.nome}</Text>
                            <Text style={styles.preco}>R$ {item.preco.toFixed(2)}</Text>
                        </View>

                        <View style={styles.controls}>
                            <TouchableOpacity onPress={() => remover(item.id!)}>
                                <Text style={styles.btn}>-</Text>
                            </TouchableOpacity>

                            <Text style={styles.qtd}>
                                {selecionados[item.id!] || 0}
                            </Text>

                            <TouchableOpacity onPress={() => adicionar(item.id!)}>
                                <Text style={styles.btn}>+</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15 },
    title: { color: "#fff", fontSize: 18, fontWeight: "bold", marginBottom: 10 },

    addButton: {
        backgroundColor: '#e50914',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 15
    },

    addButtonText: {
        color: '#fff',
        fontWeight: 'bold'
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#1e1e1e",
        padding: 12,
        borderRadius: 8,
        marginBottom: 10
    },

    nome: { color: "#fff", fontWeight: "bold" },
    preco: { color: "#4caf50" },

    controls: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },

    btn: {
        color: "#fff",
        fontSize: 18,
        backgroundColor: "#333",
        paddingHorizontal: 10,
        borderRadius: 5
    },

    qtd: {
        color: "#fff",
        minWidth: 20,
        textAlign: "center"
    }
});