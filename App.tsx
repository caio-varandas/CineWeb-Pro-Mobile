import React from 'react';
import { StatusBar } from 'react-native';
import { Routes } from './src/routes';
import { AuthProvider } from './src/contexts/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <StatusBar barStyle="light-content" backgroundColor="#e50914" />
      <Routes />
    </AuthProvider>
  );
}
