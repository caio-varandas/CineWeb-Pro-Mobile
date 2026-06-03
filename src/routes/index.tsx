import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../contexts/AuthContext';

// Auth
import { Login } from '../pages/Auth/Login';
import { Registro } from '../pages/Auth/Registro';
import { EsqueciSenha } from '../pages/Auth/EsqueciSenha';

// Cliente
import { HomeCliente } from '../pages/Cliente/HomeCliente';
import { FilmesCliente } from '../pages/Cliente/FilmesCliente';
import { SessoesCliente } from '../pages/Cliente/SessoesCliente';
import { Compra } from '../pages/Cliente/Compra';
import { Pagamento } from '../pages/Cliente/Pagamento';
import { Comprovante } from '../pages/Cliente/Comprovante';
import { MeusIngressos } from '../pages/Cliente/MeusIngressos';

// Admin (já existentes, mantidos)
import { Home } from '../pages/Home';
import { FilmeLista } from '../pages/Filmes/FilmeLista';
import { FilmeCadastro } from '../pages/Filmes/FilmeCadastro';
import { SalaLista } from '../pages/Salas/SalaLista';
import { SalaCadastro } from '../pages/Salas/SalaCadastro';
import { SessaoLista } from '../pages/Sessao/SessaoLista';
import { SessaoCadastro } from '../pages/Sessao/SessaoCadastro';
import { LancheLista } from '../pages/Lanches/LancheLista';
import { LancheCadastro } from '../pages/Lanches/LancheCadastro';
import { Venda } from '../pages/Venda';

const Stack = createNativeStackNavigator();

const screenOptions = {
    headerStyle: { backgroundColor: '#e50914' },
    headerTintColor: '#fff',
    headerTitleStyle: { fontWeight: 'bold' as const },
    contentStyle: { backgroundColor: '#121212' },
};

const AuthRoutes = () => (
    <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="Registro" component={Registro} options={{ title: 'Criar conta' }} />
        <Stack.Screen
            name="EsqueciSenha"
            component={EsqueciSenha}
            options={{ title: 'Recuperar senha' }}
        />
    </Stack.Navigator>
);

const AppRoutes = () => (
    <Stack.Navigator screenOptions={screenOptions} initialRouteName="HomeCliente">
        {/* Cliente */}
        <Stack.Screen
            name="HomeCliente"
            component={HomeCliente}
            options={{ title: 'CineWeb' }}
        />
        <Stack.Screen
            name="FilmesCliente"
            component={FilmesCliente}
            options={{ title: 'Em Cartaz' }}
        />
        <Stack.Screen
            name="SessoesCliente"
            component={SessoesCliente}
            options={{ title: 'Sessões' }}
        />
        <Stack.Screen name="Compra" component={Compra} options={{ title: 'Comprar Ingresso' }} />
        <Stack.Screen name="Pagamento" component={Pagamento} options={{ title: 'Pagamento' }} />
        <Stack.Screen
            name="Comprovante"
            component={Comprovante}
            options={{ title: 'Comprovante', headerBackVisible: false }}
        />
        <Stack.Screen
            name="MeusIngressos"
            component={MeusIngressos}
            options={{ title: 'Meus Ingressos' }}
        />

        {/* Admin */}
        <Stack.Screen name="Home" component={Home} options={{ title: 'Painel Admin' }} />
        <Stack.Screen
            name="FilmeLista"
            component={FilmeLista}
            options={{ title: 'Catálogo de Filmes' }}
        />
        <Stack.Screen
            name="FilmeCadastro"
            component={FilmeCadastro}
            options={{ title: 'Gerenciar Filme' }}
        />
        <Stack.Screen
            name="SalaLista"
            component={SalaLista}
            options={{ title: 'Estrutura de Salas' }}
        />
        <Stack.Screen
            name="SalaCadastro"
            component={SalaCadastro}
            options={{ title: 'Gerenciar Sala' }}
        />
        <Stack.Screen
            name="SessaoLista"
            component={SessaoLista}
            options={{ title: 'Programação' }}
        />
        <Stack.Screen
            name="SessaoCadastro"
            component={SessaoCadastro}
            options={{ title: 'Agendar Sessão' }}
        />
        <Stack.Screen
            name="LancheLista"
            component={LancheLista}
            options={{ title: 'Bombonière' }}
        />
        <Stack.Screen
            name="LancheCadastro"
            component={LancheCadastro}
            options={{ title: 'Novo Lanche' }}
        />
        <Stack.Screen name="Venda" component={Venda} options={{ title: 'Vender Ingressos' }} />
    </Stack.Navigator>
);

export function Routes() {
    const { autenticado, carregando } = useAuth();

    if (carregando) {
        return (
            <View
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: '#121212',
                }}
            >
                <ActivityIndicator size="large" color="#e50914" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {autenticado ? <AppRoutes /> : <AuthRoutes />}
        </NavigationContainer>
    );
}
