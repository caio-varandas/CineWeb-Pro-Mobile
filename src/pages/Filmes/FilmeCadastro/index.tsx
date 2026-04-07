import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { IFilme } from "../../../models/Filme";
import { cadastrarFilme, atualizarFilme, getFilmePorId } from "../../../services/FilmeService";

export const FilmeCadastro = ({ route, navigation }: any) => {
    
    const id = route?.params?.id;

    const [filme, setFilme] = useState<IFilme>({
        titulo: '',
        classificacaoEtaria: '',
        duracao: 0,
        generoId: 0
    });
    
    const [carregando, setCarregando] = useState(false);

    useEffect(() => {
        if (id) {
            carregarFilme(id);
        }
    }, [id]);

    const carregarFilme = async (idFilme: number) => {
        setCarregando(true);
        try {
            const dadosDoBanco = await getFilmePorId(idFilme);
            setFilme(dadosDoBanco); 
            setCarregando(false);
        } catch (error) {
            Alert.alert("Erro", "Erro ao carregar filme para edição.");
            setCarregando(false);
            navigation.goBack();
        }
    };

    const handleSubmit = async () => {
        if (!filme.titulo || filme.duracao <= 0 || filme.generoId <= 0) {
            return Alert.alert("Aviso", "Preencha todos os campos corretamente.");
        }

        try {
            if (id) {
                await atualizarFilme(filme);
                Alert.alert("Sucesso", "Filme atualizado com sucesso!");
            } else {
                await cadastrarFilme(filme);
                Alert.alert("Sucesso", "Filme cadastrado com sucesso!");
            }
            
            navigation.goBack(); 
        } catch (error) {
            Alert.alert("Erro", "Erro ao salvar o filme. Verifique a conexão com a API.");
            console.error(error);
        }
    };

    if (carregando) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#e50914" />
                <Text style={{ color: '#fff', marginTop: 10 }}>Carregando dados do filme...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>{id ? "Editar Filme" : "Cadastrar Novo Filme"}</Text>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Título do Filme</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Digite o nome do filme"
                    placeholderTextColor="#666"
                    value={filme.titulo}
                    onChangeText={(text) => setFilme({ ...filme, titulo: text })}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Classificação Indicativa</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Ex: Livre, 12, 18"
                    placeholderTextColor="#666"
                    value={filme.classificacaoEtaria}
                    onChangeText={(text) => setFilme({ ...filme, classificacaoEtaria: text })}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Duração (minutos)</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Ex: 120"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={filme.duracao === 0 ? '' : filme.duracao.toString()}
                    onChangeText={(text) => setFilme({ ...filme, duracao: Number(text) })}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>ID do Gênero</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Digite o ID do gênero (ex: 1)"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={filme.generoId === 0 ? '' : filme.generoId.toString()}
                    onChangeText={(text) => setFilme({ ...filme, generoId: Number(text) })}
                />
            </View>

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                <Text style={styles.submitText}>{id ? "Salvar Alterações" : "Cadastrar Filme"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Text style={styles.backText}>Cancelar</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
    title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20, marginTop: 20, textAlign: 'center' },
    formGroup: { marginBottom: 15 },
    label: { color: '#fff', marginBottom: 5, fontSize: 16 },
    input: { backgroundColor: '#1e1e1e', color: '#fff', padding: 12, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: '#e50914' },
    submitButton: { backgroundColor: '#e50914', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 20 },
    submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    backButton: { backgroundColor: 'transparent', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    backText: { color: '#aaa', fontWeight: 'bold', fontSize: 16 }
});