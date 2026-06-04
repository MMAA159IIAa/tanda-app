import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { BASE_URL } from '../config/api';

export default function JoinTandaScreen({ user, navigate, routeParams }) {
  const [codigo, setCodigo] = useState(routeParams?.codigo || '');
  const [tandaPreview, setTandaPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  // Si viene con código preseleccionado (del link de invitación), buscar automáticamente
  useEffect(() => {
    if (routeParams?.codigo) {
      buscarTanda(routeParams.codigo);
    }
  }, []);

  const buscarTanda = async (codigoBuscar) => {
    const c = (codigoBuscar || codigo).trim().toUpperCase();
    if (!c) {
      setError('Ingresa un código de invitación');
      return;
    }
    setError('');
    setLoading(true);
    setTandaPreview(null);
    try {
      const res = await fetch(`${BASE_URL}/api/tandas/by-code/${c}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Código no encontrado');
      setTandaPreview(data);
      setCodigo(c);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!tandaPreview) return;
    setJoining(true);
    try {
      const res = await fetch(`${BASE_URL}/api/tandas/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo_invitacion: codigo, usuario_id: user.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al unirse');

      if (typeof window !== 'undefined' && window.alert) {
        window.alert(`¡Bienvenido a "${tandaPreview.nombre}"! 🎉`);
      } else {
        Alert.alert('¡Éxito!', `Te has unido a "${tandaPreview.nombre}". ¡A ahorrar!`);
      }
      navigate('Dashboard');
    } catch (e) {
      setError(e.message);
      if (typeof window !== 'undefined' && window.alert) window.alert('Error: ' + e.message);
    } finally {
      setJoining(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        
        <TouchableOpacity onPress={() => navigate('Dashboard')} style={styles.backBtn}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>

        <Text style={styles.title}>🔍 Buscar EstuTanda</Text>
        <Text style={styles.mainFeatureText}>“Aquí no solo ahorras… aquí tu estutanda está protegida y puedes ganar más si cumples”</Text>

        {/* BUSCADOR */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.input}
            placeholder="Código de Invitación (ej. X9F21A)"
            value={codigo}
            onChangeText={setCodigo}
            autoCapitalize="characters"
            placeholderTextColor="#94a3b8"
          />
          <TouchableOpacity style={styles.searchBtn} onPress={() => buscarTanda(codigo)} disabled={loading}>
            <Text style={styles.searchBtnText}>{loading ? '...' : '🔍'}</Text>
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {loading && <ActivityIndicator size="large" color="#16a34a" style={{ marginTop: 30 }} />}

        {/* PREVISUALIZACIÓN DE TANDA */}
        {tandaPreview && (
          <View style={styles.previewCard}>
            <Text style={styles.previewEmoji}>🏦</Text>
            <Text style={styles.previewName}>{tandaPreview.nombre}</Text>
            
            <View style={styles.previewGrid}>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>💰 Aportación</Text>
                <Text style={styles.previewValue}>${tandaPreview.monto_semanal}<Text style={styles.previewSub}>/sem</Text></Text>
              </View>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>👥 Participantes</Text>
                <Text style={styles.previewValue}>{estutandaPreview.participantes?.length || 0}<Text style={styles.previewSub}>/10</Text></Text>
              </View>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>🏦 Recibes</Text>
                <Text style={[styles.previewValue, { color: '#16a34a' }]}>${(Number(tandaPreview.monto_semanal) * 10 * 0.93).toLocaleString()}</Text>
              </View>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>📅 Duración</Text>
                <Text style={styles.previewValue}>{estutandaPreview.duracion_semanas}<Text style={styles.previewSub}> semanas</Text></Text>
              </View>
            </View>

            <View style={styles.trustRow}>
              <Text style={styles.heroTitle}>La primera app donde tu estutanda nunca se detiene</Text>
              <Text style={styles.badgeText}>⭐ NUEVA ERA DEL AHORRO</Text>
            </View>

            <TouchableOpacity
              style={[styles.joinBtn, joining && { opacity: 0.5 }]}
              onPress={handleJoin}
              disabled={joining}
            >
              <Text style={styles.joinBtnText}>{joining ? 'Uniéndome...' : `🚀 Unirme a ${tandaPreview.nombre}`}</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  container: { padding: 20, paddingBottom: 50 },
  backBtn: { marginBottom: 20, marginTop: 10 },
  backText: { color: '#475569', fontSize: 16, fontWeight: '800' },
  title: { fontSize: 28, fontWeight: '900', color: '#0f172a', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#64748b', fontWeight: '600', marginBottom: 24, lineHeight: 22 },

  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  input: {
    flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 14,
    borderWidth: 1.5, borderColor: '#e2e8f0', fontSize: 16, color: '#0f172a',
    fontWeight: 'bold', letterSpacing: 2
  },
  searchBtn: {
    backgroundColor: '#16a34a', paddingHorizontal: 18, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center'
  },
  searchBtnText: { fontSize: 22 },
  errorText: { color: '#ef4444', fontWeight: '700', marginBottom: 12, textAlign: 'center' },

  previewCard: {
    backgroundColor: '#fff', borderRadius: 24, padding: 24, marginTop: 20,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 16, elevation: 4
  },
  previewEmoji: { fontSize: 40, textAlign: 'center', marginBottom: 10 },
  previewName: { fontSize: 26, fontWeight: '900', color: '#0f172a', textAlign: 'center', marginBottom: 20 },

  previewGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  previewItem: { width: '48%', backgroundColor: '#f8fafc', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#f1f5f9' },
  previewLabel: { fontSize: 12, color: '#64748b', fontWeight: '800', marginBottom: 6 },
  previewValue: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  previewSub: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },

  trustRow: { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 14, marginBottom: 20, gap: 6, borderWidth: 1, borderColor: '#dcfce7' },
  trustText: { color: '#15803d', fontWeight: '700', fontSize: 13, textAlign: 'center' },

  joinBtn: {
    backgroundColor: '#16a34a', paddingVertical: 18, borderRadius: 16, alignItems: 'center',
    shadowColor: '#16a34a', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { height: 4, width: 0 }, elevation: 5
  },
  joinBtnText: { color: '#fff', fontSize: 17, fontWeight: '900' }
});
