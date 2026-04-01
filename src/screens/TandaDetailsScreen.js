import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform, Alert, Share, Linking } from 'react-native';
import { useStripe } from '../components/StripeWrapper';
import { BASE_URL } from '../config/api';

const ADMIN_TELEFONO = '6625827754';


export default function TandaDetailsScreen({ user, tandaId, navigate }) {
  const [tanda, setTanda] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState('pendiente'); 
  const [selectedMethod, setSelectedMethod] = useState('stripe'); 
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  useEffect(() => {
    fetchTanda();
  }, [tandaId]);

  const fetchTanda = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/api/tandas/${tandaId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se encontró la tanda');
      // Determinar estado real del participante
      const miParticipacion = data.participantes?.find(p => p.usuario_id === user.id);
      let estadoDB = miParticipacion?.estado;

      // El Admin siempre aparece como PAGADO
      const esAdmin = user?.telefono === ADMIN_TELEFONO;
      if (esAdmin) {
        estadoDB = 'pagado';
        // Forzar visualmente en la lista de participantes
        const adminIndex = data.participantes?.findIndex(p => p.usuario_id === user.id);
        if (adminIndex !== -1 && data.participantes) {
          data.participantes[adminIndex].estado = 'pagado';
        }
      }

      setTanda(data);

      // 'activo' es el valor DEFAULT de la BD → significa que aún no ha pagado
      if (estadoDB === 'pagado') setPaymentStatus('pagado');
      else if (estadoDB === 'pendiente_confirmacion') setPaymentStatus('pendiente_confirmacion');
      else setPaymentStatus('pendiente'); // activo, atrasado, null → mostrar opciones de pago

    } catch (e) {
      console.error("Error cargando tanda:", e);
      if (typeof window !== 'undefined' && window.alert) window.alert('Error: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <SafeAreaView style={styles.container}>
      <Text style={{textAlign: 'center', marginTop: 100, fontSize: 18}}>Cargando Tanda Real...</Text>
    </SafeAreaView>
  );

  if (!tanda) return (
    <SafeAreaView style={styles.container}>
       <TouchableOpacity onPress={() => navigate('Dashboard')} style={styles.backBtn}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>
      <Text style={{textAlign: 'center', marginTop: 100, fontSize: 18}}>Tanda no encontrada</Text>
    </SafeAreaView>
  );

  const getStatusColor = (estado) => {
    if (estado === 'pagado' || estado === 'activa') return '#22c55e'; 
    if (estado === 'activo' || estado === 'esperando') return '#eab308'; 
    if (estado === 'pendiente_confirmacion') return '#fb923c'; 
    if (estado === 'atrasado') return '#ef4444'; 
    return '#64748b';
  };

  const getStatusDisplay = (estado) => {
    if (estado === 'pagado') return '✔ PAGADO';
    if (estado === 'activo' || estado === 'pendiente') return '🟡 PENDIENTE';
    if (estado === 'pendiente_confirmacion') return '⏳ EN PROCESO';
    if (estado === 'atrasado') return '❌ ATRASADO';
    return (estado || 'DESCONOCIDO').toUpperCase();
  };

  const handlePagar = () => {
    if (!tanda) return;
    let msg = '';
    if (selectedMethod === 'stripe') msg = `¿Deseas cobrar $${tanda.monto_semanal} de tu tarjeta registrada?`;
    if (selectedMethod === 'oxxo') msg = `Generaremos una referencia OXXO por $${tanda.monto_semanal}.`;
    if (selectedMethod === 'spei') msg = `Generaremos una CLABE SPEI por $${tanda.monto_semanal}.`;

    const confirmPayment = async () => {
      try {
        setLoading(true);
        // 1. Create intent
        const res = await fetch(`${BASE_URL}/api/tandas/${tandaId}/create-intent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usuario_id: user.id, monto: tanda.monto_semanal, method: selectedMethod })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error creando intención de pago');

        if (selectedMethod === 'stripe') {
            const { clientSecret, paymentIntentId } = data;
            
            // 2. Initialize Payment Sheet
            const { error: initError } = await initPaymentSheet({
              merchantDisplayName: 'Tanda Confiable',
              paymentIntentClientSecret: clientSecret,
            });
            if (initError) throw new Error(initError.message);

            // 3. Present Payment Sheet
            const { error: presentError } = await presentPaymentSheet();
            if (presentError) throw new Error(presentError.message);

            // 4. Verify Payment with Backend
            const verifyRes = await fetch(`${BASE_URL}/api/tandas/${tandaId}/verify-payment`, {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ usuario_id: user.id, monto: tanda.monto_semanal, method: 'stripe', paymentIntentId })
            });
            if (!verifyRes.ok) throw new Error('Error al verificar el pago en el servidor');
        } else {
            // OXXO / SPEI
            const verifyRes = await fetch(`${BASE_URL}/api/tandas/${tandaId}/verify-payment`, {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ usuario_id: user.id, monto: tanda.monto_semanal, method: selectedMethod })
            });
            if (!verifyRes.ok) throw new Error('Error registrando el pago en efectivo');
            if (data.ticketUrl) {
                if (Platform.OS === 'web') window.open(data.ticketUrl, '_blank');
                else Linking.openURL(data.ticketUrl);
            }
        }
        
        setPaymentStatus('pagado');
        fetchTanda(); // Refresh participants

        if (typeof window !== 'undefined' && window.alert) window.alert('✅ ¡Pago Exitoso! Tu ahorro está seguro.');
        else Alert.alert('✅ Pago Exitoso', 'Tu aportación ha sido registrada.');
      } catch (err) {
        if (typeof window !== 'undefined' && window.alert) window.alert('❌ Error: ' + err.message);
        else Alert.alert('Error', err.message);
      } finally {
        setLoading(false);
      }
    };

    // Hybrid Alert Prompt
    if (typeof window !== 'undefined' && window.confirm) {
      if (window.confirm(msg)) confirmPayment();
    } else {
      Alert.alert('💰 Confirmar Pago', msg, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Pagar ahora', onPress: confirmPayment }
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 💣 BANNER TOP */}
      <View style={styles.topTrustBanner}>
         <Text style={styles.topTrustText}>🛡️ Tu tanda nunca se detiene</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 40}}>
        
        {/* BACK + COMPARTIR */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigate('Dashboard')} style={styles.backBtn}>
            <Text style={styles.backText}>← Volver</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.shareIconBtn}
            onPress={() => {
              const text = `¡Únete a mi Tanda "${tanda.nombre}" en Tanda Confiable! Código: ${tanda.codigo_invitacion}`;
              const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
              if (Platform.OS === 'web') window.open(url, '_blank');
              else Share.share({ message: text });
            }}
          >
            <Text style={styles.shareIconText}>📲 Compartir</Text>
          </TouchableOpacity>
        </View>

        {/* 1. HEADER LA TANDA */}
        <View style={styles.headerBlock}>
           <Text style={styles.title}>{tanda.nombre}</Text>
           <View style={styles.headerInfoRow}>
              <Text style={styles.subtitleType}>${tanda.monto_semanal} / semana</Text>
              <View style={[styles.statusBadge, {backgroundColor: getStatusColor(tanda.estado) + '15'}]}>
                 <Text style={[styles.statusBadgeText, {color: getStatusColor(tanda.estado)}]}>
                   {tanda.estado.toUpperCase()}
                 </Text>
              </View>
           </View>
        </View>

        {/* 3. PROGRESO */}
        <View style={styles.progressContainer}>
            <View style={styles.progressLabels}>
            <Text style={styles.progressTextDark}>Semana 1</Text>
            <Text style={styles.progressTextLight}>de {tanda.duracion_semanas}</Text>
            </View>
            <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, {width: `${(1 / tanda.duracion_semanas) * 100}%`}]} />
            </View>
        </View>

        {/* 2. RESUMEN GRID */}
        <View style={styles.gridSummary}>
           <View style={styles.gridBox}>
              <Text style={styles.gridLabel}>💰 Recibes</Text>
              <Text style={styles.gridValueColor}>${(Number(tanda.monto_semanal) * 10 * 0.93).toLocaleString()}</Text>
           </View>
           <View style={styles.gridBox}>
              <Text style={styles.gridLabel}>🔴 Tu estado</Text>
              <Text style={[styles.gridValue, {color: getStatusColor(paymentStatus)}]}>
                 {getStatusDisplay(paymentStatus)}
              </Text>
           </View>
        </View>

        {/* --- PANTALLA HIBRIDA DE PAGOS --- */}
        {paymentStatus === 'pendiente' && (
          <View style={styles.paymentSection}>
            <Text style={styles.paymentTitle}>Elige cómo pagar tu aportación:</Text>

            <View style={styles.methodsRow}>
              <TouchableOpacity 
                style={[styles.methodBtn, selectedMethod === 'stripe' && styles.methodActive]} 
                onPress={() => setSelectedMethod('stripe')}
              >
                <Text style={styles.methodIcon}>💳</Text>
                <Text style={styles.methodName}>Tarjeta</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.methodBtn, selectedMethod === 'oxxo' && styles.methodActive]} 
                onPress={() => setSelectedMethod('oxxo')}
              >
                <Text style={styles.methodIcon}>🏪</Text>
                <Text style={styles.methodName}>OXXO</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.methodBtn, selectedMethod === 'spei' && styles.methodActive]} 
                onPress={() => setSelectedMethod('spei')}
              >
                <Text style={styles.methodIcon}>🏦</Text>
                <Text style={styles.methodName}>SPEI</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.payPrimaryBtn} onPress={handlePagar}>
              <Text style={styles.payPrimaryText}>👉 Pagar ${tanda.monto_semanal}</Text>
            </TouchableOpacity>
          </View>
        )}

        {paymentStatus === 'pagado' && (
          <View style={styles.paidSuccessBtn}>
            <Text style={styles.paidSuccessText}>✔ Pago acreditado exitosamente</Text>
          </View>
        )}

        {/* 5. SEGURIDAD */}
        <View style={styles.securityBlock}>
           <Text style={styles.securityTitle}>🛡️ Fondo Activo: ${Number(tanda.saldo_fondo).toLocaleString()}</Text>
           <Text style={styles.securityDesc}>Si alguien falla durante esta semana, el sistema cubrirá automáticamente el pago.</Text>
        </View>

        {/* 6. LISTA DE PARTICIPANTES */}
        <View style={styles.participantsSection}>
            <Text style={styles.sectionTitle}>Participantes ({tanda.participantes?.length}/10)</Text>
            
            {(tanda.participantes || []).map(p => (
            <View key={p.id} style={styles.participantRow}>
                <View style={styles.pLeft}>
                <View style={styles.pTurno}><Text style={styles.pTurnoText}>{p.posicion_turno || '?'}</Text></View>
                <View>
                    <Text style={[styles.pName, p.usuario_id === user.id && {color: '#16a34a'}]}>
                        {p.usuario.nombre} {p.usuario_id === user.id ? '(Tú)' : ''}
                    </Text>
                    <Text style={[styles.pStatusText, {color: getStatusColor(p.estado)}]}>
                        {getStatusDisplay(p.estado)}
                    </Text>
                </View>
                </View>
            </View>
            ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  topTrustBanner: { backgroundColor: '#15803d', paddingVertical: Platform.OS === 'android' ? 35 : 12, alignItems: 'center' },
  topTrustText: { color: '#ffffff', fontWeight: '900', fontSize: 13 },
  backBtn: { paddingHorizontal: 20, paddingTop: 15, paddingBottom: 10 },
  backText: { color: '#475569', fontWeight: '800', fontSize: 15 },
  headerBlock: { paddingHorizontal: 20, marginBottom: 20 },
  title: { fontSize: 32, fontWeight: '900', color: '#0f172a' },
  headerInfoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  subtitleType: { fontSize: 18, color: '#475569', fontWeight: '900', marginRight: 15 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusBadgeText: { fontSize: 12, fontWeight: '900' },
  progressContainer: { marginHorizontal: 20, marginBottom: 15 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressTextDark: { fontSize: 16, fontWeight: '900', color: '#0f172a' },
  progressTextLight: { fontSize: 14, fontWeight: '800', color: '#64748b' },
  progressBarBg: { height: 10, backgroundColor: '#e2e8f0', borderRadius: 5, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#16a34a', borderRadius: 5 },
  gridSummary: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 20, justifyContent: 'space-between', marginBottom: 15 },
  gridBox: { width: '48%', backgroundColor: '#ffffff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#f1f5f9' },
  gridLabel: { fontSize: 13, color: '#64748b', fontWeight: '800', marginBottom: 8 },
  gridValue: { fontSize: 16, fontWeight: '900', color: '#0f172a' },
  gridValueColor: { fontSize: 20, fontWeight: '900', color: '#16a34a' },
  
  paymentSection: { marginHorizontal: 20, backgroundColor: '#ffffff', padding: 20, borderRadius: 20, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 20 },
  paymentTitle: { fontSize: 16, fontWeight: '900', color: '#0f172a', marginBottom: 15 },
  methodsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  methodBtn: { flex: 0.31, paddingVertical: 15, borderRadius: 12, borderWidth: 2, borderColor: '#e2e8f0', alignItems: 'center', backgroundColor: '#f8fafc' },
  methodActive: { borderColor: '#3b82f6', backgroundColor: '#eff6ff' },
  methodIcon: { fontSize: 24, marginBottom: 5 },
  methodName: { fontSize: 14, fontWeight: '800', color: '#0f172a' },
  payPrimaryBtn: { backgroundColor: '#16a34a', borderRadius: 16, paddingVertical: 18, alignItems: 'center', shadowColor: '#16a34a', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: {height: 4, width: 0}, elevation: 5 },
  payPrimaryText: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  paidSuccessBtn: { marginHorizontal: 20, backgroundColor: '#dcfce7', borderRadius: 16, paddingVertical: 20, alignItems: 'center', marginBottom: 20, borderWidth: 2, borderColor: '#22c55e' },
  paidSuccessText: { color: '#15803d', fontSize: 16, fontWeight: '900' },
  processingBtn: { marginHorizontal: 20, backgroundColor: '#fff7ed', borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 2, borderColor: '#fdba74' },
  processingTitle: { color: '#c2410c', fontSize: 16, fontWeight: '900', marginBottom: 8 },
  processingDesc: { color: '#ea580c', fontSize: 14, fontWeight: '600', marginBottom: 15, lineHeight: 20 },
  voucherBtn: { backgroundColor: '#ea580c', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  voucherBtnText: { color: '#ffffff', fontWeight: '900', fontSize: 14 },
  
  securityBlock: { marginHorizontal: 20, backgroundColor: '#f0fdf4', padding: 18, borderRadius: 16, borderWidth: 1, borderColor: '#bbf7d0', marginBottom: 25 },
  securityTitle: { fontSize: 15, fontWeight: '900', color: '#15803d', marginBottom: 6 },
  securityDesc: { fontSize: 13, color: '#166534', fontWeight: '700' },

  participantsSection: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginBottom: 15 },
  participantRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', padding: 16, borderRadius: 14, marginBottom: 10, borderWidth: 1, borderColor: '#f1f5f9' },
  pLeft: { flexDirection: 'row', alignItems: 'center' },
  pTurno: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  pTurnoText: { fontSize: 14, fontWeight: '900', color: '#475569' },
  pName: { fontSize: 15, fontWeight: '900', color: '#0f172a', marginBottom: 2 },
  pStatusText: { fontSize: 12, fontWeight: '800' },
  shareIconBtn: { marginRight: 16, backgroundColor: '#f0fdf4', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: '#bbf7d0' },
  shareIconText: { color: '#16a34a', fontWeight: '900', fontSize: 14 }
});
