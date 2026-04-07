import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { Home } from '../pages/Home';
import { FilmeLista } from '../pages/Filmes/FilmeLista';
import { FilmeCadastro } from '../pages/Filmes/FilmeCadastro';
import { SalaLista } from '../pages/Salas/SalaLista';
import { SalaCadastro } from '../pages/Salas/SalaCadastro';
import { SessaoLista } from '../pages/Sessao/SessaoLista';
import { SessaoCadastro } from '../pages/Sessao/SessaoCadastro';
import { LancheLista } from '../pages/Lanches/LancheLista';
import { Venda } from '../pages/Venda';

const Stack = createNativeStackNavigator();

export function Routes() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#e50914' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: '#121212' }
        }}
      >
        <Stack.Screen name="Home" component={Home} options={{ title: 'Painel Admin' }} />
        
        <Stack.Screen name="FilmeLista" component={FilmeLista} options={{ title: 'Catálogo de Filmes' }} />
        <Stack.Screen name="FilmeCadastro" component={FilmeCadastro} options={{ title: 'Gerenciar Filme' }} />
        
        <Stack.Screen name="SalaLista" component={SalaLista} options={{ title: 'Estrutura de Salas' }} />
        <Stack.Screen name="SalaCadastro" component={SalaCadastro} options={{ title: 'Gerenciar Sala' }} />
        
        <Stack.Screen name="SessaoLista" component={SessaoLista} options={{ title: 'Programação' }} />
        <Stack.Screen name="SessaoCadastro" component={SessaoCadastro} options={{ title: 'Agendar Sessão' }} />
        
        <Stack.Screen name="LancheLista" component={LancheLista} options={{ title: 'Bombonière' }} />
        
        <Stack.Screen name="Venda" component={Venda} options={{ title: 'Vender Ingressos' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}