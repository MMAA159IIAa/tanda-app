import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import { BASE_URL } from '../config/api';


export default function AdminDashboardScreen({ user, navigate }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/api/admin/dashboard`);
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <SafeAreaView style={styles.container}>
      <ActivityIndicator size="large" color="#3182ce" style={{marginTop: 100}} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigate('Dashboard')} style={styles.backBtn}>
          <Text style={styles.backText}>← Volver a la App</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Panel de Control Admin 🔒</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>💰 Ganancias (5%)</Text>
            <Text style={styles.statValue}>${stats?.ganancias_totales?.toLocaleString()}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>🚀 Tandas Activas</Text>
            <Text style={styles.statValue}>{stats?.tandas_activas}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>👥 Usuarios Totales</Text>
            <Text style={styles.statValue}>{stats?.usuarios_activos}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>⚠️ Alertas Críticas</Text>
        {stats?.alertas_criticas?.length === 0 ? (
          <Text style={styles.noAlerts}>Todo bajo control. Sin riesgos detectados. ✅</Text>
        ) : (
          stats?.alertas_criticas?.map((alert, idx) => (
            <View key={idx} style={styles.alertCard}>
              <Text style={styles.alertTanda}>{alert.nombre}</Text>
              <Text style={styles.alertMsg}>{alert.mensaje}</Text>
            </View>
          ))
        )}

        <TouchableOpacity style={styles.refreshBtn} onPress={fetchStats}>
          <Text style={styles.refreshText}>Actualizar Datos</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  scroll: { padding: 20 },
  backBtn: { marginBottom: 20 },
  backText: { color: '#3182ce', fontWeight: 'bold' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2d3748', marginBottom: 25 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statBox: { width: '48%', backgroundColor: '#fff', padding: 20, borderRadius: 15, marginBottom: 15, elevation: 2 },
  statLabel: { fontSize: 13, color: '#718096', marginBottom: 5 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#2d3748' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#e53e3e', marginTop: 20, marginBottom: 15 },
  noAlerts: { color: '#4a5568', fontStyle: 'italic' },
  alertCard: { backgroundColor: '#fff5f5', padding: 15, borderRadius: 10, borderLeftWidth: 5, borderLeftColor: '#f56565', marginBottom: 10 },
  alertTanda: { fontWeight: 'bold', fontSize: 16, color: '#c53030' },
  alertMsg: { color: '#c53030', marginTop: 5 },
  refreshBtn: { marginTop: 30, backgroundColor: '#2d3748', padding: 15, borderRadius: 10, alignItems: 'center' },
  refreshText: { color: '#fff', fontWeight: 'bold' }
});
