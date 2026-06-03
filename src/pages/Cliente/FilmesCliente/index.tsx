import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { listarFilmes } from '../../../services/FilmeService';
import { IFilme } from '../../../models/Filme';

export const FilmesCliente = ({ navigation }: any) => {
    const [filmes, setFilmes] = useState<IFilme[]>([]);
    const [carregando, setCarregando] = useState(true);

    useFocusEffect(
        useCallback(() => {
            carregar();
        }, []),
    );

    const carregar = async () => {
        try {
            setCarregando(true);
            const dados = await listarFilmes();
            setFilmes(dados);
        } catch (error: any) {
            Alert.alert('Erro', 'Não foi possível carregar os filmes.');
        } finally {
            setCarregando(false);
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
            <View style={styles.headerBox}>
                <Text style={styles.title}>Em Cartaz</Text>
                <Text style={styles.subtitle}>Toque em um filme para ver as sessões</Text>
            </View>

            {filmes.length === 0 ? (
                <View style={styles.empty}>
                    <Ionicons name="film-outline" size={60} color="#444" />
                    <Text style={styles.emptyText}>Nenhum filme em cartaz no momento</Text>
                </View>
            ) : (
                <FlatList
                    data={filmes}
                    keyExtractor={(item) => item.id!.toString()}
                    contentContainerStyle={{ padding: 15, paddingTop: 5 }}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() =>
                                navigation.navigate('SessoesCliente', {
                                    filmeId: item.id,
                                    titulo: item.titulo,
                                })
                            }
                        >
                            <View style={styles.posterPlaceholder}>
                                <Ionicons name="film" size={32} color="#e50914" />
                            </View>

                            <View style={styles.info}>
                                <Text style={styles.filmeTitle} numberOfLines={2}>
                                    {item.titulo}
                                </Text>
                                <View style={styles.row}>
                                    <Ionicons name="time" size={14} color="#aaa" />
                                    <Text style={styles.metaText}>{item.duracao} min</Text>
                                </View>
                                <View style={styles.row}>
                                    <Ionicons name="warning" size={14} color="#ffc107" />
                                    <Text style={styles.metaText}>
                                        {item.classificacaoEtaria}
                                    </Text>
                                </View>
                                {item.genero?.nome && (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{item.genero.nome}</Text>
                                    </View>
                                )}
                            </View>

                            <Ionicons name="chevron-forward" size={26} color="#e50914" />
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
    headerBox: { padding: 20, paddingBottom: 10 },
    title: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
    subtitle: { color: '#aaa', fontSize: 13, marginTop: 4 },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { color: '#666', marginTop: 10 },
    card: {
        backgroundColor: '#1e1e1e',
        borderRadius: 12,
        padding: 15,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderLeftWidth: 4,
        borderLeftColor: '#e50914',
    },
    posterPlaceholder: {
        width: 60,
        height: 80,
        backgroundColor: '#000',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    info: { flex: 1 },
    filmeTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 3 },
    metaText: { color: '#aaa', fontSize: 12 },
    badge: {
        backgroundColor: '#333',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
        marginTop: 5,
    },
    badgeText: { color: '#fff', fontSize: 11 },
});
