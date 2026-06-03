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
import { esqueciSenha, resetarSenha } from '../../../services/AuthService';

export const EsqueciSenha = ({ navigation }: any) => {
    const [etapa, setEtapa] = useState<'email' | 'token'>('email');
    const [email, setEmail] = useState('');
    const [token, setToken] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmar, setConfirmar] = useState('');
    const [carregando, setCarregando] = useState(false);

    const solicitarToken = async () => {
        if (!email) return Alert.alert('Aviso', 'Informe seu e-mail.');
        try {
            setCarregando(true);
            const data: any = await esqueciSenha(email.trim().toLowerCase());

            // O backend retorna o token na resposta (sem e-mail real).
            if (data.resetToken) {
                setToken(data.resetToken);
                Alert.alert(
                    'Token gerado',
                    'Use o token preenchido automaticamente abaixo para definir uma nova senha.',
                );
            } else {
                Alert.alert(
                    'Verifique seu e-mail',
                    'Se este e-mail estiver cadastrado, você receberá um token.',
                );
            }
            setEtapa('token');
        } catch (error: any) {
            Alert.alert('Erro', error.message || 'Falha ao solicitar token.');
        } finally {
            setCarregando(false);
        }
    };

    const definirNovaSenha = async () => {
        if (!token || !novaSenha) {
            return Alert.alert('Aviso', 'Preencha token e nova senha.');
        }
        if (novaSenha.length < 6) {
            return Alert.alert('Aviso', 'Nova senha deve ter ao menos 6 caracteres.');
        }
        if (novaSenha !== confirmar) {
            return Alert.alert('Aviso', 'As senhas não conferem.');
        }

        try {
            setCarregando(true);
            await resetarSenha(token.trim(), novaSenha);
            Alert.alert('Sucesso', 'Senha alterada. Faça login com a nova senha.', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error: any) {
            Alert.alert('Erro', error.message || 'Falha ao redefinir senha.');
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
                    <Ionicons name="key" size={50} color="#e50914" />
                    <Text style={styles.title}>Recuperar senha</Text>
                    <Text style={styles.subtitle}>
                        {etapa === 'email'
                            ? 'Informe seu e-mail para receber o token de recuperação'
                            : 'Use o token recebido para definir uma nova senha'}
                    </Text>
                </View>

                <View style={styles.card}>
                    {etapa === 'email' ? (
                        <>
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
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.submitButton, carregando && { opacity: 0.6 }]}
                                onPress={solicitarToken}
                                disabled={carregando}
                            >
                                {carregando ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.submitText}>Solicitar token</Text>
                                )}
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <View style={styles.formGroup}>
                                <Text style={styles.label}>Token</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Token recebido"
                                    placeholderTextColor="#666"
                                    value={token}
                                    onChangeText={setToken}
                                    autoCapitalize="none"
                                />
                            </View>

                            <View style={styles.formGroup}>
                                <Text style={styles.label}>Nova senha</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Mínimo 6 caracteres"
                                    placeholderTextColor="#666"
                                    value={novaSenha}
                                    onChangeText={setNovaSenha}
                                    secureTextEntry
                                />
                            </View>

                            <View style={styles.formGroup}>
                                <Text style={styles.label}>Confirmar nova senha</Text>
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
                                onPress={definirNovaSenha}
                                disabled={carregando}
                            >
                                {carregando ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.submitText}>Salvar nova senha</Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setEtapa('email')}
                                style={styles.backLink}
                            >
                                <Text style={styles.backText}>Voltar e usar outro e-mail</Text>
                            </TouchableOpacity>
                        </>
                    )}

                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backLink}>
                        <Text style={styles.backText}>Voltar para login</Text>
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
    title: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 10 },
    subtitle: {
        color: '#aaa',
        fontSize: 13,
        marginTop: 4,
        textAlign: 'center',
        paddingHorizontal: 20,
    },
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
