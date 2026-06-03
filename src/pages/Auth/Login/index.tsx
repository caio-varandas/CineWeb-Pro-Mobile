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

export const Login = ({ navigation }: any) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            return Alert.alert('Aviso', 'Preencha e-mail e senha.');
        }
        if (password.length < 6) {
            return Alert.alert('Aviso', 'Senha deve ter ao menos 6 caracteres.');
        }

        try {
            setCarregando(true);
            await login(email.trim().toLowerCase(), password);
        } catch (error: any) {
            Alert.alert('Erro ao entrar', error.message || 'Não foi possível autenticar.');
        } finally {
            setCarregando(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.logoBox}>
                    <Ionicons name="film" size={70} color="#e50914" />
                    <Text style={styles.logoTitle}>
                        CineWeb <Text style={{ color: '#e50914' }}>Pro</Text>
                    </Text>
                    <Text style={styles.logoSub}>Sua sala de cinema no bolso</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Entrar</Text>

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
                        <View style={styles.senhaWrapper}>
                            <TextInput
                                style={[styles.input, { flex: 1, borderLeftWidth: 0 }]}
                                placeholder="Sua senha"
                                placeholderTextColor="#666"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!mostrarSenha}
                            />
                            <TouchableOpacity
                                onPress={() => setMostrarSenha((v) => !v)}
                                style={styles.eyeBtn}
                            >
                                <Ionicons
                                    name={mostrarSenha ? 'eye-off' : 'eye'}
                                    size={20}
                                    color="#aaa"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => navigation.navigate('EsqueciSenha')}
                        style={styles.linkRight}
                    >
                        <Text style={styles.linkText}>Esqueci minha senha</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.submitButton, carregando && { opacity: 0.6 }]}
                        onPress={handleLogin}
                        disabled={carregando}
                    >
                        {carregando ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>Entrar</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.separator}>
                        <View style={styles.line} />
                        <Text style={styles.separatorText}>ou</Text>
                        <View style={styles.line} />
                    </View>

                    <TouchableOpacity
                        style={styles.outlineButton}
                        onPress={() => navigation.navigate('Registro')}
                    >
                        <Text style={styles.outlineText}>Criar nova conta</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
    logoBox: { alignItems: 'center', marginBottom: 30 },
    logoTitle: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginTop: 10 },
    logoSub: { color: '#aaa', fontSize: 14, marginTop: 4 },
    card: {
        backgroundColor: '#1e1e1e',
        padding: 20,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#e50914',
    },
    cardTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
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
    senhaWrapper: {
        flexDirection: 'row',
        backgroundColor: '#000',
        borderRadius: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#e50914',
        alignItems: 'center',
    },
    eyeBtn: { paddingHorizontal: 12 },
    linkRight: { alignSelf: 'flex-end', marginBottom: 20 },
    linkText: { color: '#e50914', fontSize: 13, fontWeight: 'bold' },
    submitButton: {
        backgroundColor: '#e50914',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    line: { flex: 1, height: 1, backgroundColor: '#333' },
    separatorText: { color: '#aaa', marginHorizontal: 10 },
    outlineButton: {
        borderWidth: 1,
        borderColor: '#e50914',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    outlineText: { color: '#e50914', fontWeight: 'bold', fontSize: 16 },
});
