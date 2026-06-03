import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../contexts/AuthContext';

export const HomeCliente = ({ navigation }: any) => {
    const { usuario, logout } = useAuth();

    return (
        <ScrollView style={styles.container}>
            <ImageBackground
                source={{
                    uri: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop',
                }}
                style={styles.hero}
                imageStyle={{ opacity: 0.35 }}
            >
                <View style={styles.heroContent}>
                    <Text style={styles.helloText}>Olá,</Text>
                    <Text style={styles.userName}>{usuario?.name || usuario?.email}</Text>
                    <Text style={styles.heroTitle}>
                        CineWeb <Text style={{ color: '#e50914' }}>Pro</Text>
                    </Text>
                    <Text style={styles.heroSub}>
                        Escolha o filme, o assento e leve sua pipoca!
                    </Text>
                </View>
            </ImageBackground>

            <View style={styles.grid}>
                <ActionCard
                    title="EM CARTAZ"
                    label="Ver todos os filmes"
                    icon="film"
                    onPress={() => navigation.navigate('FilmesCliente')}
                />

                <ActionCard
                    title="MEUS INGRESSOS"
                    label="Comprovantes salvos"
                    icon="ticket"
                    onPress={() => navigation.navigate('MeusIngressos')}
                />

                <ActionCard
                    title="ADMIN"
                    label="Painel administrativo"
                    icon="settings"
                    onPress={() => navigation.navigate('Home')}
                />

                <ActionCard
                    title="SAIR"
                    label="Encerrar sessão"
                    icon="log-out"
                    danger
                    onPress={logout}
                />
            </View>
        </ScrollView>
    );
};

const ActionCard = ({ title, label, icon, onPress, danger }: any) => (
    <TouchableOpacity
        style={[styles.card, danger && { borderLeftColor: '#dc3545' }]}
        onPress={onPress}
    >
        <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Ionicons name={icon} size={24} color={danger ? '#dc3545' : '#e50914'} />
        </View>
        <Text style={styles.cardLabel}>{label}</Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    hero: { width: '100%', paddingVertical: 40, backgroundColor: '#000' },
    heroContent: { paddingHorizontal: 20, alignItems: 'flex-start' },
    helloText: { color: '#aaa', fontSize: 14 },
    userName: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
    heroTitle: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
    heroSub: { fontSize: 14, color: '#ccc', marginBottom: 5, lineHeight: 22 },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        padding: 15,
        marginTop: -20,
    },
    card: {
        width: '48%',
        backgroundColor: '#1e1e1e',
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        borderLeftWidth: 4,
        borderLeftColor: '#e50914',
        minHeight: 110,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    cardTitle: { color: '#888', fontSize: 10, fontWeight: 'bold' },
    cardLabel: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
