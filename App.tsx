import React from 'react';
import { StatusBar } from 'react-native';
import { Routes } from './src/routes'; // Puxando as rotas que você acabou de criar

export default function App() {
  return (
    <>
      {/* Deixa a barra de bateria e hora do celular branquinha, combinando com o app escuro */}
      <StatusBar barStyle="light-content" backgroundColor="#e50914" />
      
      {/* Chama o arquivo de rotas que vai controlar qual tela aparece */}
      <Routes />
    </>
  );
}