import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, StatusBar } from 'react-native';
import { StripeProvider } from './src/components/StripeWrapper';
import { STRIPE_PUBLISHABLE_KEY } from './src/config/api';
import LandingScreen from './src/screens/LandingScreen';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import CreateTandaScreen from './src/screens/CreateTandaScreen';
import JoinTandaScreen from './src/screens/JoinTandaScreen';
import TandaDetailsScreen from './src/screens/TandaDetailsScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import * as Linking from 'expo-linking';

const prefix = Linking.createURL('/');
const linking = {
  prefixes: [prefix, 'tandaconfiable://', 'https://tandaconfiable.com'],
  config: {
    screens: {
      JoinTanda: 'join/:code', 
      TandaDetails: 'tanda/:tandaId'
    }
  }
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Landing');
  const [user, setUser] = useState(null);
  const [activeTandaId, setActiveTandaId] = useState(null);
  const [navigationParams, setNavigationParams] = useState({});

  const navigate = (screen, params = {}) => {
    if (params.tandaId) setActiveTandaId(params.tandaId);
    setNavigationParams(params);
    setCurrentScreen(screen);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Landing':
        return <LandingScreen onStart={() => navigate('Login')} />;
      case 'Login':
        return <LoginScreen onLogin={(u) => { setUser(u); navigate('Dashboard'); }} />;
      case 'Dashboard':
        return <DashboardScreen user={user} navigate={navigate} onLogout={() => { setUser(null); navigate('Login'); }}/>;
      case 'CreateTanda':
        return <CreateTandaScreen user={user} navigate={navigate} />;
      case 'JoinTanda':
        return <JoinTandaScreen user={user} navigate={navigate} routeParams={navigationParams} />;
      case 'TandaDetails':
        return <TandaDetailsScreen user={user} tandaId={activeTandaId} navigate={navigate} routeParams={navigationParams} />;
      case 'AdminDashboard':
        return <AdminDashboardScreen user={user} navigate={navigate} />;
      default:
        return <LoginScreen onLogin={(u) => { setUser(u); navigate('Dashboard'); }} />;
    }
  };

  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        {renderScreen()}
      </SafeAreaView>
    </StripeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
});
