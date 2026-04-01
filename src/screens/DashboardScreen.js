import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform } from 'react-native';
import { BASE_URL } from '../config/api';


export default function DashboardScreen({ user, navigate, onLogout }) {
  const [alertas, setAlertas] = useState([]);
  const [misTandas, setMisTandas] = useState([]);
  const [tandasSistema, setTandasSistema] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Usando 127.0.0.1 para consistencia con LoginScreen
      const resUser = await fetch(`${BASE_URL}/api/tandas/user/${user.id}`);
      const dataUser = await resUser.json();
      
      const resSys = await fetch(`${BASE_URL}/api/tandas/system/available`);
      const dataSys = await resSys.json();

      setMisTandas(Array.isArray(dataUser) ? dataUser : []);
      setTandasSistema(Array.isArray(dataSys) ? dataSys : []);
    } catch (error) {
      console.error("Error al cargar datos del Dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  // Cálculo Dinámico
  let totalRecibir = 0;
  let hasPending = false;

  misTandas.forEach(t => {
    const miParticipacion = t.participantes?.find(p => p.usuario_id === user.id);
    const posicion = miParticipacion?.posicion_turno;
    const semanaActual = 1; // MVP: Simulación, expandir después

    if (t.estado === 'activa' && posicion === semanaActual) {
      totalRecibir += (Number(t.monto_semanal) * 10 * 0.93);
    }
    if (miParticipacion?.estado === 'atrasado') {
      hasPending = true;
    }
  });

  useEffect(() => {
    const nuevasAlertas = [];
    if (hasPending) nuevasAlertas.push({ id: 1, tipo: 'warning', texto: '⚠️ Tienes un pago pendiente esta semana.' });
    if (misTandas.length > 0) nuevasAlertas.push({ id: 2, tipo: 'info', texto: `ℹ️ Tienes ${misTandas.length} tanda(s) activa(s).` });
    else nuevasAlertas.push({ id: 3, tipo: 'info', texto: 'ℹ️ Únete a una tanda para empezar a ahorrar.' });

    setAlertas(nuevasAlertas);
  }, [hasPending, misTandas.length]);

  const getStatusColor = (estado) => {
    switch(estado) {
      case 'pagado': case 'activo': case 'activa': return '#22c55e';
      case 'pendiente': case 'esperando': return '#eab308';
      case 'atrasado': return '#ef4444';
      default: return '#94a3b8';
    }
  };

  const getNivelIcon = (nivel) => {
    const n = nivel?.toLowerCase();
    if (n === 'premium') return '👑';
    if (n === 'pro') return '⭐';
    if (n === 'medio') return '🔥';
    return '🌱';
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola, {user?.nombre || 'Christian'} 👋</Text>
          <Text style={styles.levelTag}>
            Nivel: <Text style={{fontWeight: '900', textTransform: 'capitalize'}}>{user?.nivel || 'Pro'}</Text> {getNivelIcon(user?.nivel || 'pro')}
          </Text>
        </View>
        <TouchableOpacity style={styles.notificationBtn} onPress={onLogout}>
          <Text style={styles.notificationIcon}>🔔</Text>
          {alertas.length > 0 && <View style={styles.notificationBadge} />}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 40}}>
        
        {/* 3. ALERTAS INTELIGENTES */}
        {alertas.map(al => (
          <View key={al.id} style={[styles.alertBox, al.tipo === 'warning' ? styles.alertWarning : styles.alertInfo]}>
            <Text style={[styles.alertText, al.tipo === 'warning' ? styles.alertWarningText : styles.alertInfoText]}>
              {al.texto}
            </Text>
          </View>
        ))}

        {/* 2. RESUMEN FINANCIERO */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.summaryContainer}>
          <View style={[styles.summaryCard, styles.cardReceive]}>
            <Text style={[styles.summaryCardTitle, {color: '#dcfce7'}]}>Recibes esta semana</Text>
            <Text style={styles.summaryCardValue}>${totalRecibir > 0 ? totalRecibir.toLocaleString('es-MX') : '4,000'}</Text>
          </View>
          
          <View style={styles.summaryCard}>
            <Text style={styles.summaryCardTitle}>📅 Próximo pago</Text>
            <Text style={styles.summaryCardValueSmall}>Hoy / Mañana</Text>
          </View>
          
          <View style={[styles.summaryCard, {backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', borderWidth: 1}]}>
            <Text style={[styles.summaryCardTitle, {color: '#166534'}]}>🛡️ Tandas protegidas</Text>
            <Text style={[styles.summaryCardValueSmall, {color: '#15803d'}]}>{misTandas.length} activas</Text>
          </View>
        </ScrollView>

        {/* 4. TUS TANDAS */}
        <Text style={styles.sectionTitle}>Tus Tandas Activas</Text>
        <View style={styles.listPadding}>
          {misTandas.map(tanda => (
            <View key={tanda.id} style={styles.tandaCard}>
              <View style={styles.tandaCardHeader}>
                <View>
                  <Text style={styles.tandaTitle}>{tanda.nombre}</Text>
                  <Text style={styles.tandaSubtitle}>Tipo {tanda.tipo} • Sem 1/{tanda.duracion_semanas} • Turno #{tanda.participantes?.find(p => p.usuario_id === user.id)?.posicion_turno || '?'}</Text>
                </View>
                <View style={styles.badgeProtected}>
                  <Text style={styles.badgeProtectedText}>Protegida 🛡️</Text>
                </View>
              </View>

              <View style={styles.tandaContentRow}>
                <View>
                  <View style={styles.statusRow}>
                    <View style={[styles.statusDot, {backgroundColor: getStatusColor(tanda.estado)}]} />
                    <Text style={[styles.statusText, {color: getStatusColor(tanda.estado)}]}>
                      {tanda.estado.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* MINI LISTA DE USUARIOS */}
                <View style={styles.avatarGroup}>
                  {(tanda.participantes || []).slice(0, 4).map((p, i) => (
                    <View key={i} style={[styles.avatar, {borderColor: '#16a34a'}]}>
                      <Text style={styles.avatarText}>{p.usuario.nombre[0]}</Text>
                    </View>
                  ))}
                  {tanda.participantes?.length > 4 && (
                    <View style={[styles.avatar, {backgroundColor: '#f1f5f9', borderColor: '#cbd5e1'}]}>
                      <Text style={[styles.avatarText, {color: '#64748b'}]}>+{tanda.participantes.length - 4}</Text>
                    </View>
                  )}
                </View>
              </View>

              <TouchableOpacity style={styles.detailButton} onPress={() => navigate('TandaDetails', { tandaId: tanda.id })}>
                <Text style={styles.detailButtonText}>👉 Ver detalles</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* 5. DESCUBRIR TANDAS */}
        <View style={styles.discoverHeader}>
          <View>
            <Text style={styles.sectionTitle}>Únete a una tanda</Text>
            <Text style={styles.sectionSubtitle}>Empieza a ahorrar hoy mismo</Text>
          </View>
          <TouchableOpacity onPress={() => {/* Pantalla 4 */}}>
            <Text style={styles.linkText}>👉 Ver todas</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.discoverList}>
          {tandasSistema.map(sis => (
            <View key={sis.id} style={styles.discoverCard}>
              <View style={styles.discoverCardHeader}>
                 <Text style={styles.discoverTitle}>{sis.nombre}</Text>
                 {sis._count?.participantes >= 8 && (
                    <Text style={[styles.fireTag, {alignSelf: 'flex-start'}]}>🔥 Casi llena</Text>
                 )}
              </View>
              <Text style={styles.discoverAmount}>${sis.monto_semanal} <Text style={{fontSize: 12, color: '#64748b'}}>semanal</Text></Text>
              
              <View style={styles.discoverStats}>
                <Text style={styles.discoverStatText}>👥 {sis._count?.participantes || 0}/{sis.total_integrantes} LUGARES</Text>
                <Text style={styles.discoverStatText}>🛡️ PROTEGIDA</Text>
                <Text style={styles.discoverStatText}>⭐ GRUPO: {sis.nivel_requerido || 'BASICO'}</Text>
              </View>

              <TouchableOpacity style={styles.joinPrimaryButton} onPress={() => navigate('JoinTanda', { codigo: sis.codigo_invitacion })}>
                <Text style={styles.joinPrimaryButtonText}>👉 Unirme</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>

        {/* BOTÓN: TENGO UN CÓDIGO DE INVITACIÓN */}
        <TouchableOpacity style={styles.inviteCodeBtn} onPress={() => navigate('JoinTanda', {})}>
          <Text style={styles.inviteCodeIcon}>🔑</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.inviteCodeTitle}>Tengo un código de invitación</Text>
            <Text style={styles.inviteCodeSub}>Busca la tanda privada a la que te invitaron</Text>
          </View>
          <Text style={{ fontSize: 20 }}>→</Text>
        </TouchableOpacity>

        {/* 6. CREAR TANDA (SECUNDARIO) */}
        <TouchableOpacity style={styles.createSecondaryBtn} onPress={() => navigate('CreateTanda')}>
          <Text style={styles.createSecondaryText}>👉 Crear tanda privada</Text>
        </TouchableOpacity>

        {/* 7. RANKING / GAMIFICACIÓN */}
        <View style={styles.extraSection}>
           <Text style={styles.extraTitle}>🏆 Top Usuarios</Text>
           <View style={styles.rankingRow}>
              <View style={styles.rankingBox}>
                 <Text style={styles.rankingIcon}>🥇</Text>
                 <Text style={styles.rankingName}>María (Más cumplida)</Text>
              </View>
              <View style={styles.rankingBox}>
                 <Text style={styles.rankingIcon}>🗣️</Text>
                 <Text style={styles.rankingName}>Juan (+Referidos)</Text>
              </View>
           </View>
        </View>

      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: Platform.OS === 'android' ? 25 : 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15 },
  greeting: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
  levelTag: { fontSize: 16, color: '#16a34a', marginTop: 2, fontWeight: '700' },
  notificationBtn: { backgroundColor: '#ffffff', padding: 10, borderRadius: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2, position: 'relative' },
  notificationIcon: { fontSize: 20 },
  notificationBadge: { position: 'absolute', top: 8, right: 8, width: 12, height: 12, borderRadius: 6, backgroundColor: '#ef4444', borderWidth: 2, borderColor: '#fff' },
  
  alertBox: { marginHorizontal: 20, padding: 14, borderRadius: 12, marginBottom: 15, borderWidth: 1 },
  alertWarning: { backgroundColor: '#fef08a', borderColor: '#fde047' },
  alertInfo: { backgroundColor: '#e0f2fe', borderColor: '#bae6fd' },
  alertText: { fontWeight: '800', fontSize: 14, textAlign: 'center' },
  alertWarningText: { color: '#854d0e' },
  alertInfoText: { color: '#0369a1' },

  summaryContainer: { paddingHorizontal: 20, marginBottom: 20, gap: 12 },
  summaryCard: { backgroundColor: '#ffffff', borderRadius: 18, padding: 18, width: 160, shadowColor: '#94a3b8', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.1, shadowRadius: 10, elevation: 2, marginRight: 12, borderWidth: 1, borderColor: '#f1f5f9' },
  cardReceive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  cardSmall: { width: '48%' }, // Not used in ScrollView implementation directly due to fixed width 160
  summaryCardTitle: { fontSize: 13, fontWeight: '800', color: '#64748b', marginBottom: 8 },
  summaryCardValue: { fontSize: 28, fontWeight: '900', color: '#ffffff' },
  summaryCardValueSmall: { fontSize: 18, fontWeight: '900', color: '#0f172a' },

  sectionTitle: { fontSize: 22, fontWeight: '900', marginHorizontal: 20, color: '#0f172a' },
  sectionSubtitle: { fontSize: 15, color: '#64748b', marginHorizontal: 20, marginTop: 2, fontWeight: '600' },
  listPadding: { paddingHorizontal: 20, marginTop: 12 },
  
  tandaCard: { backgroundColor: '#ffffff', borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#94a3b8', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.1, shadowRadius: 12, elevation: 3, borderWidth: 1, borderColor: '#f1f5f9' },
  tandaCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  tandaTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
  tandaSubtitle: { fontSize: 14, color: '#64748b', marginTop: 4, fontWeight: '800' },
  badgeProtected: { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeProtectedText: { color: '#16a34a', fontSize: 12, fontWeight: '900' },
  
  tandaContentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 12, height: 12, borderRadius: 6, marginRight: 6 },
  statusText: { fontSize: 15, fontWeight: '900' },
  
  avatarGroup: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 34, height: 34, borderRadius: 17, borderWidth: 2.5, backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center', marginLeft: -12 },
  avatarText: { fontSize: 11, fontWeight: '900', color: '#0f172a' },
  
  detailButton: { backgroundColor: '#f8fafc', padding: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  detailButtonText: { color: '#334155', fontWeight: '800', fontSize: 15 },

  discoverHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 12, paddingRight: 20 },
  linkText: { color: '#16a34a', fontWeight: '800', fontSize: 15 },
  
  discoverList: { paddingHorizontal: 20, paddingBottom: 15 },
  discoverCard: { backgroundColor: '#ffffff', width: 240, padding: 18, borderRadius: 20, marginRight: 15, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#94a3b8', shadowOpacity: 0.1, shadowRadius: 10, elevation: 3 },
  discoverCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  discoverTitle: { fontSize: 17, fontWeight: '900', color: '#0f172a', flex: 1, paddingRight: 10 },
  fireTag: { color: '#ea580c', fontSize: 12, fontWeight: '900', backgroundColor: '#ffedd5', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, overflow: 'hidden' },
  discoverAmount: { fontSize: 24, fontWeight: '900', color: '#16a34a', marginBottom: 15 },
  discoverStats: { marginBottom: 15, gap: 6 },
  discoverStatText: { fontSize: 13, color: '#475569', fontWeight: '800' },
  
  joinPrimaryButton: { backgroundColor: '#16a34a', padding: 14, borderRadius: 12, alignItems: 'center' },
  joinPrimaryButtonText: { color: '#ffffff', fontWeight: '900', fontSize: 15 },

  createSecondaryBtn: { marginHorizontal: 20, marginTop: 15, marginBottom: 20, padding: 16, borderRadius: 16, borderWidth: 2, borderColor: '#cbd5e1', alignItems: 'center', borderStyle: 'dashed' },
  createSecondaryText: { color: '#475569', fontWeight: '900', fontSize: 15 },

  extraSection: { marginHorizontal: 20, padding: 18, borderRadius: 16, backgroundColor: '#fffbeb', borderColor: '#fde68a', borderWidth: 1 },
  extraTitle: { fontSize: 18, fontWeight: '900', color: '#92400e', marginBottom: 12 },
  rankingRow: { gap: 10 },
  rankingBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#fef08a' },
  rankingIcon: { fontSize: 20, marginRight: 10 },
  rankingName: { fontSize: 15, fontWeight: '800', color: '#92400e' },

  inviteCodeBtn: {
    marginHorizontal: 20, marginTop: 10, marginBottom: 8, padding: 18, borderRadius: 18,
    backgroundColor: '#eff6ff', borderWidth: 1.5, borderColor: '#bfdbfe',
    flexDirection: 'row', alignItems: 'center', gap: 14,
    shadowColor: '#3b82f6', shadowOpacity: 0.1, shadowRadius: 8, elevation: 2
  },
  inviteCodeIcon: { fontSize: 26 },
  inviteCodeTitle: { fontSize: 16, fontWeight: '900', color: '#1e3a8a', marginBottom: 2 },
  inviteCodeSub: { fontSize: 13, color: '#3b82f6', fontWeight: '600' },
});
