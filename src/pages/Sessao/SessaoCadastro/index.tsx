import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { cadastrarSessao, atualizarSessao, getSessaoPorId } from "../../../services/SessaoService";

export const SessaoCadastro = ({ route, navigation }: any) => {
    const id = route?.params?.id;
    
    const [sessao, setSessao] = useState({
        filmeId: '',
        salaId: '',
        valorIngresso: '',
        dataHorario: new Date().toISOString()
    });

    const [carregando, setCarregando] = useState(false);

    useEffect(() => {
        if (id) {
            carregarSessaoBd(id);
        }
    }, [id]);

    const carregarSessaoBd = async (idSessao: number) => {
        setCarregando(true);
        try {
            const dados = await getSessaoPorId(idSessao);
            setSessao({
                filmeId: dados.filmeId.toString(),
                salaId: dados.salaId.toString(),
                valorIngresso: dados.valorIngresso.toString(),
                dataHorario: String(dados.dataHorario)
            });
            
            setCarregando(false);
        } catch (error) {
            Alert.alert("Erro", "Falha ao puxar os dados da sessão para edição.");
            setCarregando(false);
            navigation.goBack();
        }
    };

    const handleSubmit = async () => {
        if (!sessao.filmeId || !sessao.salaId || !sessao.valorIngresso) {
            return Alert.alert("Aviso", "Preencha todos os campos numéricos.");
        }

        const dadosFinais = {
            ...sessao,
            id: id,
            filmeId: Number(sessao.filmeId),
            salaId: Number(sessao.salaId),
            valorIngresso: Number(sessao.valorIngresso.replace(',', '.'))
        };

        try {
            if (id) {
                await atualizarSessao(dadosFinais as any);
                Alert.alert("Sucesso", "Programação atualizada com sucesso!");
            } else {
                await cadastrarSessao(dadosFinais as any);
                Alert.alert("Sucesso", "Nova sessão agendada com sucesso!");
            }
            navigation.goBack();
        } catch (error) {
            Alert.alert("Erro", "Falha ao salvar a sessão. Verifique o servidor.");
        }
    };

    if (carregando) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#e50914" />
                <Text style={{ color: '#fff', marginTop: 10 }}>Puxando dados da programação...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>{id ? "Editar Programação" : "Nova Programação"}</Text>

            <View style={styles.formGroup}>
                <Text style={styles.label}>ID do Filme</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Ex: 1"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={sessao.filmeId}
                    onChangeText={(t) => setSessao({...sessao, filmeId: t.replace(/[^0-9]/g, '')})}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>ID da Sala</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Ex: 1"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={sessao.salaId}
                    onChangeText={(t) => setSessao({...sessao, salaId: t.replace(/[^0-9]/g, '')})}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Valor do Ingresso (R$)</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Ex: 40.50 ou 40,50"
                    placeholderTextColor="#666"
                    keyboardType="decimal-pad"
                    value={sessao.valorIngresso}
                    onChangeText={(t) => setSessao({...sessao, valorIngresso: t})}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Data e Hora (ISO String)</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Ex: 2026-05-20T19:00:00Z"
                    placeholderTextColor="#666"
                    value={sessao.dataHorario}
                    onChangeText={(t) => setSessao({...sessao, dataHorario: t})}
                />
            </View>

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                <Text style={styles.submitText}>{id ? "Salvar Alterações" : "Agendar Sessão"}</Text>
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
    formGroup: { marginBottom: 15 },
    label: { color: '#fff', marginBottom: 5, fontSize: 16 },
    input: { backgroundColor: '#1e1e1e', color: '#fff', padding: 12, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: '#e50914' },
    submitButton: { backgroundColor: '#e50914', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    backButton: { backgroundColor: 'transparent', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    backText: { color: '#aaa', fontWeight: 'bold', fontSize: 16 }
});