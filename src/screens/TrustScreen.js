import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function TrustScreen({ onContinue }) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.emoji}>🛡️</Text>
          <Text style={styles.title}>¿Por qué confiar en Tanda Confiable?</Text>
          <Text style={styles.subtitle}>Tu ahorro es sagrado, y nosotros lo protegemos con tecnología de punta.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.icon}>✅</Text>
            <View style={styles.textBlock}>
              <Text style={styles.itemTitle}>Fondo de Protección</Text>
              <Text style={styles.itemDesc}>Cada tanda tiene un fondo de seguridad. Si alguien falla, el sistema cubre el pago automáticamente.</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Text style={styles.icon}>🤖</Text>
            <View style={styles.textBlock}>
              <Text style={styles.itemTitle}>Validación con IA</Text>
              <Text style={styles.itemDesc}>Solo personas con buen historial pueden entrar a tandas de montos altos. Evitamos fraudes antes de que ocurran.</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Text style={styles.icon}>⚖️</Text>
            <View style={styles.textBlock}>
              <Text style={styles.itemTitle}>Legalidad y Transparencia</Text>
              <Text style={styles.itemDesc}>Tu dinero se gestiona a través de procesadores de pago certificados. Todo queda registrado.</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>+500</Text>
            <Text style={styles.statLabel}>Usuarios Reales</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>100%</Text>
            <Text style={styles.statLabel}>Pagos Seguros</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.button} onPress={onContinue}>
          <Text style={styles.buttonText}>¡Entendido! Quiero registrarme</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#ffffff' },
  container: { padding: 24, alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 32, marginTop: 20 },
  emoji: { fontSize: 60, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '900', color: '#16a34a', textAlign: 'center', lineHeight: 34 },
  subtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginTop: 12, fontWeight: '600' },
  
  card: { backgroundColor: '#f8fafc', padding: 20, borderRadius: 24, width: '100%', borderWidth: 1, borderColor: '#e2e8f0' },
  row: { flexDirection: 'row', marginBottom: 24 },
  icon: { fontSize: 26, marginRight: 16 },
  textBlock: { flex: 1 },
  itemTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 4 },
  itemDesc: { fontSize: 14, color: '#475569', lineHeight: 20, fontWeight: '500' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 32, marginBottom: 40 },
  statBox: { backgroundColor: '#f0fdf4', padding: 16, borderRadius: 16, width: '47%', alignItems: 'center', borderWidth: 1, borderColor: '#dcfce7' },
  statNum: { fontSize: 24, fontWeight: '900', color: '#16a34a' },
  statLabel: { fontSize: 12, color: '#15803d', fontWeight: '800', marginTop: 4 },

  button: { backgroundColor: '#16a34a', paddingVertical: 18, paddingHorizontal: 32, borderRadius: 16, width: '100%', alignItems: 'center', shadowColor: '#16a34a', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: {height: 4, width: 0}, elevation: 5 },
  buttonText: { color: '#ffffff', fontSize: 18, fontWeight: '900' }
});
