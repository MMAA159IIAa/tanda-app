import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, ScrollView, Platform, Share, Linking } from 'react-native';
import { BASE_URL } from '../config/api';


export default function CreateTandaScreen({ user, navigate }) {
  const [nombre, setNombre] = useState('');
  const [tipoSeleccionado, setTipoSeleccionado] = useState('Media');
  const [duracion, setDuracion] = useState(10);
  const [isCreated, setIsCreated] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [realTandaId, setRealTandaId] = useState('');

  const tiposTanda = [
    { id: 'Básica', monto: 200, color: '#22c55e', icon: '🌱' },
    { id: 'Media', monto: 400, color: '#3b82f6', icon: '🔵' },
    { id: 'Pro', monto: 500, color: '#a855f7', icon: '🟣' },
    { id: 'Premium', monto: 1000, color: '#eab308', icon: '👑' },
  ];

  const currentTipo = tiposTanda.find(t => t.id === tipoSeleccionado);
  const montoRecibir = currentTipo.monto * duracion * 0.93; // 93% a repartir

  const handleCreate = async () => {
    if (!nombre.trim()) {
      return Alert.alert('Falta Nombre', 'Por favor ingresa un nombre para tu tanda.');
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/tandas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre,
          tipo: tipoSeleccionado,
          monto_semanal: currentTipo.monto,
          duracion_semanas: duracion,
          creador_id: user.id
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al crear tanda');

      setRealTandaId(data.id);
      setGeneratedCode(data.codigo_invitacion);
      setIsCreated(true);
    } catch (e) {
      if (typeof window !== 'undefined' && window.alert) window.alert('Error: ' + e.message);
      else Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    const text = `¡Únete a mi Tanda Privada "${nombre}" en Tanda Confiable! Ahorramos $${currentTipo.monto} a la semana de forma segura. Usa mi código: ${generatedCode}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;

    try {
      if (Platform.OS === 'web') {
        window.open(url, '_blank');
      } else {
        const result = await Share.share({ message: text });
        if (result.action === Share.sharedAction) {
           // Success
        }
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  // 9. PANTALLA DE CONFIRMACIÓN (DESPUÉS DE CREAR)
  if (isCreated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successView}>
          <Text style={styles.successIcon}>🎉</Text>
          <Text style={styles.successTitle}>¡Tu tanda fue creada!</Text>
          <Text style={styles.successSubtitle}>Invita a 9 personas para activarla y empezar el ahorro de inmediato.</Text>
          
          <View style={styles.codeBox}>
             <Text style={styles.codeLabel}>Tu código de invitación único:</Text>
             <Text style={styles.codeText}>{generatedCode}</Text>
          </View>

          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Text style={styles.shareButtonText}>📱 Compartir por WhatsApp</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.copyButton} onPress={() => Alert.alert('Copiado', 'Código copiado al portapapeles')}>
             <Text style={styles.copyButtonText}>📋 Copiar Enlace</Text>
          </TouchableOpacity>

          <View style={{height: 30}} />
          <TouchableOpacity style={styles.outlineButton} onPress={() => navigate('TandaDetails', { tandaId: realTandaId })}>
            <Text style={styles.outlineButtonText}>👉 Ir al detalle de mi Tanda</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigate('Dashboard')} style={styles.backBtn}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Crea tu tanda privada</Text>
        <Text style={styles.subtitle}>Invita a tus amigos y ahorren juntos con total seguridad 🛡️</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 4. NOMBRE DE LA TANDA */}
        <Text style={styles.label}>Nombre de tu grupo</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej: Tanda familia, Tanda oficina" 
          value={nombre} 
          onChangeText={setNombre} 
          placeholderTextColor="#94a3b8"
        />

        {/* 2. SELECCIÓN DE TIPO */}
        <Text style={styles.label}>Elige el monto de ahorro</Text>
        <View style={styles.cardsRow}>
          {tiposTanda.slice(0, 2).map(tipo => (
            <TouchableOpacity 
              key={tipo.id} 
              style={[styles.typeCard, tipoSeleccionado === tipo.id && {borderColor: tipo.color, backgroundColor: tipo.color + '10'}]}
              onPress={() => setTipoSeleccionado(tipo.id)}
            >
              <Text style={styles.typeIcon}>{tipo.icon}</Text>
              <Text style={styles.typeName}>{tipo.id}</Text>
              <Text style={[styles.typeAmount, {color: tipo.color}]}>${tipo.monto}/sem</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.cardsRow}>
          {tiposTanda.slice(2, 4).map(tipo => (
            <TouchableOpacity 
              key={tipo.id} 
              style={[styles.typeCard, tipoSeleccionado === tipo.id && {borderColor: tipo.color, backgroundColor: tipo.color + '10'}]}
              onPress={() => setTipoSeleccionado(tipo.id)}
            >
              <Text style={styles.typeIcon}>{tipo.icon}</Text>
              <Text style={styles.typeName}>{tipo.id}</Text>
              <Text style={[styles.typeAmount, {color: tipo.color}]}>${tipo.monto}/sem</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 3. DURACIÓN */}
        <Text style={styles.label}>Duración</Text>
        <View style={styles.duracionRow}>
           <TouchableOpacity style={[styles.duracionBtn, duracion === 10 && styles.duracionBtnActive]} onPress={() => setDuracion(10)}>
              <Text style={[styles.duracionText, duracion === 10 && styles.duracionTextActive]}>10 semanas</Text>
           </TouchableOpacity>
           <TouchableOpacity style={[styles.duracionBtn, duracion === 12 && styles.duracionBtnActive]} onPress={() => setDuracion(12)}>
              <Text style={[styles.duracionText, duracion === 12 && styles.duracionTextActive]}>12 semanas</Text>
           </TouchableOpacity>
        </View>

        {/* 5. RESUMEN AUTOMÁTICO */}
        <View style={styles.summaryBox}>
           <Text style={styles.summaryTitle}>Resumen de tu Tanda</Text>
           <View style={styles.summaryLine}><Text style={styles.sLabel}>💰 Aportas:</Text><Text style={[styles.sValue, {color: currentTipo.color}]}>${currentTipo.monto} / semana</Text></View>
           <View style={styles.summaryLine}><Text style={styles.sLabel}>👥 Participantes:</Text><Text style={styles.sValue}>10 personas</Text></View>
           <View style={styles.summaryLine}><Text style={styles.sLabel}>🏦 Recibes:</Text><Text style={[styles.sValue, {color: '#16a34a', fontSize: 18}]}>${montoRecibir.toLocaleString('es-MX')}</Text></View>
           <View style={styles.summaryLine}><Text style={styles.sLabel}>📅 Duración:</Text><Text style={styles.sValue}>{duracion} semanas</Text></View>
        </View>

        {/* 6. BLOQUE DE SEGURIDAD (CLAVE) */}
        <View style={styles.trustBlock}>
           <Text style={styles.trustBlockTitle}>🛡️ Esta tanda incluye:</Text>
           <Text style={styles.trustBullet}>✓ Protección contra incumplimiento</Text>
           <Text style={styles.trustBullet}>✓ Fondo de seguridad activo</Text>
           <Text style={styles.trustBullet}>✓ Sistema de reputación</Text>
        </View>

        {/* 7. MENSAJE DE FUNCIONAMIENTO */}
        <View style={styles.infoBox}>
           <Text style={styles.infoText}>💡 Tu tanda se activará automáticamente cuando 10 personas se unan y confirmen su participación con su primer pago.</Text>
        </View>

        {/* 8. BOTÓN PRINCIPAL */}
        <TouchableOpacity style={[styles.mainButton, loading && {opacity: 0.5}]} onPress={handleCreate} disabled={loading}>
          <Text style={styles.mainButtonText}>{loading ? 'Creando Tanda Real...' : '👉 Crear tanda privada'}</Text>
        </TouchableOpacity>
        
        {/* DOMINANCIA DE SEGURIDAD PRO */}
        <Text style={styles.footerTrustText}>🛡️ Tu dinero estará protegido en todo momento</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: Platform.OS === 'android' ? 25 : 0 },
  header: { paddingHorizontal: 24, paddingTop: 15, paddingBottom: 15 },
  backBtn: { marginBottom: 15 },
  backText: { color: '#0f172a', fontWeight: '800', fontSize: 16 },
  title: { fontSize: 32, fontWeight: '900', color: '#0f172a', lineHeight: 36 },
  subtitle: { fontSize: 16, color: '#64748b', marginTop: 10, fontWeight: '600', lineHeight: 22 },
  
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  
  label: { fontSize: 17, fontWeight: '900', color: '#0f172a', marginTop: 24, marginBottom: 12 },
  input: { backgroundColor: '#ffffff', padding: 18, borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', fontSize: 18, color: '#0f172a', shadowColor: '#94a3b8', shadowOpacity: 0.05, shadowRadius: 5, elevation: 1, fontWeight: 'bold' },
  
  cardsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  typeCard: { width: '48%', backgroundColor: '#ffffff', padding: 20, borderRadius: 16, borderWidth: 2, borderColor: '#e2e8f0', alignItems: 'center', shadowColor: '#94a3b8', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  typeIcon: { fontSize: 26, marginBottom: 8 },
  typeName: { fontSize: 16, fontWeight: '900', color: '#0f172a', marginBottom: 4 },
  typeAmount: { fontSize: 19, fontWeight: '900' },

  duracionRow: { flexDirection: 'row', gap: 12 },
  duracionBtn: { flex: 1, padding: 18, borderRadius: 14, borderWidth: 2, borderColor: '#e2e8f0', alignItems: 'center', backgroundColor: '#ffffff' },
  duracionBtnActive: { borderColor: '#16a34a', backgroundColor: '#dcfce7' },
  duracionText: { fontSize: 16, fontWeight: '900', color: '#64748b' },
  duracionTextActive: { color: '#16a34a' },

  summaryBox: { backgroundColor: '#ffffff', padding: 22, borderRadius: 18, marginTop: 28, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  summaryTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 18 },
  summaryLine: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, alignItems: 'center' },
  sLabel: { fontSize: 16, color: '#475569', fontWeight: '800' },
  sValue: { fontSize: 17, fontWeight: '900', color: '#0f172a' },

  trustBlock: { backgroundColor: '#f0fdf4', padding: 22, borderRadius: 18, marginTop: 20, borderWidth: 1.5, borderColor: '#bbf7d0' },
  trustBlockTitle: { fontSize: 17, fontWeight: '900', color: '#166534', marginBottom: 12 },
  trustBullet: { fontSize: 15, color: '#15803d', fontWeight: '800', marginBottom: 8 },

  infoBox: { backgroundColor: '#eff6ff', padding: 18, borderRadius: 16, marginTop: 20, borderWidth: 1, borderColor: '#bfdbfe' },
  infoText: { fontSize: 14, color: '#1e3a8a', fontWeight: '800', lineHeight: 22 },

  mainButton: { backgroundColor: '#16a34a', padding: 20, borderRadius: 16, alignItems: 'center', marginTop: 30, shadowColor: '#16a34a', shadowOffset: {width: 0, height: 6}, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  mainButtonText: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  
  footerTrustText: { textAlign: 'center', color: '#64748b', fontSize: 14, fontWeight: '800', marginTop: 20 },

  successView: { flex: 1, padding: 30, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  successIcon: { fontSize: 70, marginBottom: 24 },
  successTitle: { fontSize: 32, fontWeight: '900', color: '#16a34a', textAlign: 'center', marginBottom: 12, lineHeight: 36 },
  successSubtitle: { fontSize: 17, color: '#475569', textAlign: 'center', fontWeight: '700', marginBottom: 36, paddingHorizontal: 10, lineHeight: 24 },
  codeBox: { backgroundColor: '#ffffff', padding: 26, borderRadius: 20, borderWidth: 2, borderColor: '#e2e8f0', alignItems: 'center', width: '100%', marginBottom: 30, shadowColor: '#000', shadowOffset: {height: 4, width: 0}, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  codeLabel: { fontSize: 15, color: '#64748b', fontWeight: '900', marginBottom: 10 },
  codeText: { fontSize: 36, fontWeight: '900', color: '#0f172a', letterSpacing: 4 },
  shareButton: { backgroundColor: '#25D366', padding: 20, borderRadius: 16, alignItems: 'center', width: '100%', marginBottom: 16, shadowColor: '#25D366', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: {width: 0, height: 4}, elevation: 5 },
  shareButtonText: { color: '#ffffff', fontWeight: '900', fontSize: 17 },
  copyButton: { backgroundColor: '#ffffff', padding: 18, borderRadius: 16, alignItems: 'center', width: '100%', borderWidth: 2, borderColor: '#e2e8f0' },
  copyButtonText: { color: '#475569', fontWeight: '900', fontSize: 16 },
  outlineButton: { backgroundColor: 'transparent', padding: 18, borderRadius: 16, borderWidth: 2, borderColor: '#cbd5e1', alignItems: 'center', width: '100%', borderStyle: 'dashed' },
  outlineButtonText: { color: '#475569', fontWeight: '900', fontSize: 16 },
});
