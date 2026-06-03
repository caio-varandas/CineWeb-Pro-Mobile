import React, { useCallback, useState } from "react";
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ImageBackground, ActivityIndicator } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { listarFilmes } from "../../services/FilmeService";
import { listarSalas } from "../../services/SalaService";
import { listarSessoes } from "../../services/SessaoService";
import { listarPedidos } from "../../services/PedidoService";

export const Home = ({ navigation }: any) => {
    const [resumo, setResumo] = useState({
        filmes: 0,
        salas: 0,
        sessoes: 0,
        faturamento: 0
    });

    const [carregando, setCarregando] = useState(true);

    useFocusEffect(
        useCallback(() => {
            carregarResumo();
        }, [])
    );

    const carregarResumo = async () => {
        try {
            setCarregando(true);

            const [f, s, ses, pedidos] = await Promise.all([
                listarFilmes(),
                listarSalas(),
                listarSessoes(),
                listarPedidos()
            ]);

            const totalGrana = pedidos.reduce(
                (acc: any, curr: any) => acc + curr.valorTotal,
                0
            );

            setResumo({
                filmes: f.length,
                salas: s.length,
                sessoes: ses.length,
                faturamento: totalGrana
            });

        } catch (error) {
            console.error("Erro dashboard", error);
        } finally {
            setCarregando(false);
        }
    };

    const StatCard = ({ title, value, icon, routeName, label }: any) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{title}</Text>
                <Ionicons name={icon} size={24} color="#e50914" />
            </View>

            <Text style={styles.cardValue}>{value}</Text>

            <View style={styles.cardFooter}>
                <Text style={styles.cardLabel}>{label}</Text>

                {routeName && (
                    <TouchableOpacity
                        style={styles.cardButton}
                        onPress={() => navigation.navigate(routeName)}
                    >
                        <Text style={styles.cardButtonText}>Acessar</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    if (carregando) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#e50914" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <ImageBackground
                source={{ uri: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop' }}
                style={styles.heroBackground}
                imageStyle={{ opacity: 0.4 }}
            >
                <View style={styles.heroContent}>
                    <Text style={styles.heroTitle}>
                        CineWeb <Text style={{ color: '#e50914' }}>Pro</Text>
                    </Text>

                    <Text style={styles.heroSubtitle}>
                        Painel administrativo. Gerencie sua programação, salas e faturamento em tempo real.
                    </Text>

                    <TouchableOpacity
                        style={styles.heroButton}
                        onPress={() => navigation.navigate('FilmeCadastro')}
                    >
                        <Ionicons name="film-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={styles.heroButtonText}>Adicionar Filme</Text>
                    </TouchableOpacity>
                </View>
            </ImageBackground>

            {/* GRID */}
            <View style={styles.gridContainer}>

                <StatCard
                    title="CATÁLOGO"
                    value={resumo.filmes}
                    icon="film"
                    routeName="FilmeLista"
                    label="Filmes Ativos"
                />

                <StatCard
                    title="ESTRUTURA"
                    value={resumo.salas}
                    icon="easel"
                    routeName="SalaLista"
                    label="Salas Totais"
                />

                <StatCard
                    title="PROGRAMAÇÃO"
                    value={resumo.sessoes}
                    icon="time"
                    routeName="SessaoLista"
                    label="Sessões Hoje"
                />

                {/* 🔥 NOVO CARD */}
                <StatCard
                    title="BOMBONIÈRE"
                    value="🍿"
                    icon="fast-food"
                    routeName="LancheLista"
                    label="Gerenciar Lanches"
                />

                <StatCard
                    title="RECEITA TOTAL"
                    value={`R$ ${resumo.faturamento.toFixed(2)}`}
                    icon="cash"
                    routeName={null}
                    label="Vendas Acumuladas"
                />

            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },

    heroBackground: { width: '100%', paddingVertical: 40, backgroundColor: '#000' },
    heroContent: { paddingHorizontal: 20, alignItems: 'flex-start' },
    heroTitle: { fontSize: 38, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
    heroSubtitle: { fontSize: 16, color: '#ccc', marginBottom: 20, lineHeight: 24 },
    heroButton: {
        flexDirection: 'row',
        backgroundColor: '#e50914',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center'
    },
    heroButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        padding: 15,
        marginTop: -20
    },

    card: {
        width: '48%',
        backgroundColor: '#1e1e1e',
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        borderLeftWidth: 4,
        borderLeftColor: '#e50914',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },

    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10
    },

    cardTitle: { color: '#888', fontSize: 10, fontWeight: 'bold' },
    cardValue: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 15 },

    cardFooter: { flexDirection: 'column', gap: 10 },
    cardLabel: { color: '#aaa', fontSize: 11 },

    cardButton: {
        borderColor: '#e50914',
        borderWidth: 1,
        paddingVertical: 5,
        borderRadius: 15,
        alignItems: 'center'
    },

    cardButtonText: {
        color: '#e50914',
        fontSize: 12,
        fontWeight: 'bold'
    }
});