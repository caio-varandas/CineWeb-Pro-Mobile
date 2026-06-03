import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../contexts/AuthContext';

export const Registro = ({ navigation }: any) => {
    const { registrar } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmar, setConfirmar] = useState('');
    const [carregando, setCarregando] = useState(false);

    const handleRegistrar = async () => {
        if (!name.trim() || !email.trim() || !password) {
            return Alert.alert('Aviso', 'Preencha todos os campos.');
        }
        if (password.length < 6) {
            return Alert.alert('Aviso', 'Senha deve ter ao menos 6 caracteres.');
        }
        if (password !== confirmar) {
            return Alert.alert('Aviso', 'As senhas não conferem.');
        }

        try {
            setCarregando(true);
            await registrar(name.trim(), email.trim().toLowerCase(), password);
        } catch (error: any) {
            Alert.alert('Erro ao registrar', error.message || 'Falha no cadastro.');
        } finally {
            setCarregando(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                <View style={styles.header}>
                    <Ionicons name="person-add" size={50} color="#e50914" />
                    <Text style={styles.title}>Criar Conta</Text>
                    <Text style={styles.subtitle}>Comece a comprar seus ingressos agora</Text>
                </View>

                <View style={styles.card}>
                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Nome completo</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Seu nome"
                            placeholderTextColor="#666"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>E-mail</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="seu@email.com"
                            placeholderTextColor="#666"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Senha</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Mínimo de 6 caracteres"
                            placeholderTextColor="#666"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Confirmar senha</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Digite novamente"
                            placeholderTextColor="#666"
                            value={confirmar}
                            onChangeText={setConfirmar}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.submitButton, carregando && { opacity: 0.6 }]}
                        onPress={handleRegistrar}
                        disabled={carregando}
                    >
                        {carregando ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>Criar conta</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backLink}>
                        <Text style={styles.backText}>Já tem conta? Entrar</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    scroll: { flexGrow: 1, padding: 20, paddingTop: 40 },
    header: { alignItems: 'center', marginBottom: 25 },
    title: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginTop: 10 },
    subtitle: { color: '#aaa', fontSize: 14, marginTop: 4 },
    card: {
        backgroundColor: '#1e1e1e',
        padding: 20,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#e50914',
    },
    formGroup: { marginBottom: 15 },
    label: { color: '#fff', marginBottom: 5, fontSize: 14 },
    input: {
        backgroundColor: '#000',
        color: '#fff',
        padding: 12,
        borderRadius: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#e50914',
    },
    submitButton: {
        backgroundColor: '#e50914',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    backLink: { alignItems: 'center', marginTop: 15 },
    backText: { color: '#aaa', fontWeight: 'bold' },
});
