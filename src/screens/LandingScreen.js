import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Dimensions, StatusBar } from 'react-native';

const { width } = Dimensions.get('window');

export default function LandingScreen({ onStart }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      <ScrollView contentContainerStyle={styles.container} bounces={false} showsVerticalScrollIndicator={false}>
        
        {/* HERO SECTION */}
        <View style={styles.heroSection}>
          <View style={styles.badgeContainer}>
             <Text style={styles.badgeText}>⭐ NUEVA ERA DEL AHORRO</Text>
          </View>
          <Text style={styles.heroTitle}>La primera app donde tu estutanda nunca se detiene</Text>
          <Text style={styles.heroSubtitle}>Ahorra desde $200 por semana y recibe hasta $10,000 sin el riesgo de que alguien falle.</Text>
          
          <View style={styles.mainFeature}>
            <Text style={styles.fireIcon}>🔥</Text>
            <Text style={styles.mainFeatureText}>“Aquí no solo ahorras… aquí tu estutanda está protegida y puedes ganar más si cumples”</Text>
          </View>
        </View>

        {/* VALOR - TIPOS DE TANDA */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Elige tu EstuTanda Ideal</Text>
          <Text style={styles.sectionDesc}>Comienza según tu meta financiera de 10 semanas.</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardsScroll} snapToInterval={width * 0.75 + 16} decelerationRate="fast">
            
            {/* Tanda Básica */}
            <View style={[styles.card, styles.cardBasica]}>
              <Text style={styles.cardEmoji}>🟢</Text>
              <Text style={styles.cardTitle}>Básica</Text>
              <Text style={styles.cardAporte}>$200 <Text style={styles.cardPeriodo}>/ sem</Text></Text>
              <View style={styles.cardDivider} />
              <Text style={styles.cardResultadoTitle}>👉 Recibes:</Text>
              <Text style={styles.cardResultado}>$2,000</Text>
            </View>

            {/* Tanda Media */}
            <View style={[styles.card, styles.cardMedia]}>
              <Text style={styles.cardEmoji}>🔵</Text>
              <Text style={styles.cardTitle}>Media</Text>
              <Text style={styles.cardAporte}>$400 <Text style={styles.cardPeriodo}>/ sem</Text></Text>
              <View style={styles.cardDivider} />
              <Text style={styles.cardResultadoTitle}>👉 Recibes:</Text>
              <Text style={styles.cardResultado}>$4,000</Text>
            </View>

            {/* Tanda Pro */}
            <View style={[styles.card, styles.cardPro]}>
              <View style={styles.popularBadge}><Text style={styles.popularBadgeText}>MÁS POPULAR</Text></View>
              <Text style={styles.cardEmoji}>🟣</Text>
              <Text style={styles.cardTitle}>Pro</Text>
              <Text style={styles.cardAporte}>$500 <Text style={styles.cardPeriodo}>/ sem</Text></Text>
              <View style={styles.cardDivider} />
              <Text style={styles.cardResultadoTitle}>👉 Recibes:</Text>
              <Text style={styles.cardResultado}>$5,000</Text>
            </View>

            {/* Tanda Premium */}
            <View style={[styles.card, styles.cardPremium]}>
              <Text style={styles.cardEmoji}>🟡</Text>
              <Text style={styles.cardTitle}>Premium</Text>
              <Text style={styles.cardAporte}>Desde $1,000 <Text style={styles.cardPeriodo}>/ sem</Text></Text>
              <View style={styles.cardDivider} />
              <Text style={styles.cardResultadoTitle}>👉 Recibes:</Text>
              <Text style={styles.cardResultado}>$10,000+</Text>
            </View>
            
          </ScrollView>
        </View>

        {/* SEGURIDAD - MENSAJE CLAVE */}
        <View style={styles.securityBlock}>
          <View style={styles.securityHeader}>
            <Text style={styles.securityEmoji}>🛡️</Text>
            <Text style={styles.securityTitle}>“Aunque alguien falle, tu tanda sigue. Está protegida.”</Text>
          </View>
          <Text style={styles.securitySubtext}>Cada estutanda cuenta con un fondo de protección que cubre incumplimientos.</Text>
          <View style={styles.securityBulletList}>
            <View style={styles.bulletItem}><Text style={styles.bulletCheck}>✓</Text><Text style={styles.securityBullet}>Sistema de protección activo</Text></View>
            <View style={styles.bulletItem}><Text style={styles.bulletCheck}>✓</Text><Text style={styles.securityBullet}>Fondo de respaldo en cada estutanda</Text></View>
            <View style={styles.bulletItem}><Text style={styles.bulletCheck}>✓</Text><Text style={styles.securityBullet}>Monitoreo en tiempo real</Text></View>
          </View>
        </View>

        {/* BENEFICIOS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cumple y gana más</Text>
          <Text style={styles.sectionDesc}>Beneficios exclusivos para nuestros mejores usuarios.</Text>

          <View style={styles.benefitRow}>
            <View style={[styles.benefitIconBox, { backgroundColor: '#fef08a' }]}><Text style={styles.benefitIcon}>🎉</Text></View>
            <View style={styles.benefitText}>
              <Text style={styles.benefitTitle}>1. Bono por Tanda Perfecta</Text>
              <Text style={styles.benefitDesc}>Bolsa de premio, cashback y puntos si todos cumplen. <Text style={{fontWeight:'700'}}>"Si todos cumplen, todos ganan"</Text>.</Text>
            </View>
          </View>

          <View style={styles.benefitRow}>
            <View style={[styles.benefitIconBox, { backgroundColor: '#bae6fd' }]}><Text style={styles.benefitIcon}>🎯</Text></View>
            <View style={styles.benefitText}>
              <Text style={styles.benefitTitle}>2. Rifa Automática</Text>
              <Text style={styles.benefitDesc}>Participa en rifas exclusivas por cumplir tu tanda sin atrasos. Podrás ganar dinero extra.</Text>
            </View>
          </View>

          <View style={styles.benefitRow}>
            <View style={[styles.benefitIconBox, { backgroundColor: '#fbcfe8' }]}><Text style={styles.benefitIcon}>🚀</Text></View>
            <View style={styles.benefitText}>
              <Text style={styles.benefitTitle}>3. Beneficio por Invitar</Text>
              <Text style={styles.benefitDesc}>Lleva a 5 amigos y ten prioridad media. Si invitas a 10, prioridad alta (el mejor turno garantizado).</Text>
            </View>
          </View>

          <View style={styles.benefitRow}>
            <View style={[styles.benefitIconBox, { backgroundColor: '#fecaca' }]}><Text style={styles.benefitIcon}>⚠️</Text></View>
            <View style={styles.benefitText}>
              <Text style={styles.benefitTitle}>Compromiso Serio</Text>
              <Text style={styles.benefitDesc}>Fallar te limita. Perderás beneficios, baja tu reputación y podrías ser bloqueado.</Text>
            </View>
          </View>
          
          <View style={styles.premiumBanner}>
             <Text style={styles.premiumEmoji}>💎</Text>
             <View style={{flex: 1}}>
                <Text style={styles.premiumTitle}>Opción Premium - $49/mes</Text>
                <Text style={styles.premiumDesc}>Acceso a tandas verificadas, mejores posiciones de turno y mayor límite de ahorro.</Text>
             </View>
          </View>
        </View>

        {/* CTA FINAL */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.ctaButton} onPress={onStart}>
            <Text style={styles.ctaButtonText}>Empieza tu primera tanda hoy</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f172a' },
  container: { paddingBottom: 40 },
  
  // Hero
  heroSection: {
    backgroundColor: '#0f172a',
    padding: 24,
    paddingTop: 40,
    paddingBottom: 40,
    alignItems: 'flex-start',
  },
  badgeContainer: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155'
  },
  badgeText: { color: '#fbbf24', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  heroTitle: { fontSize: 36, fontWeight: '900', color: '#ffffff', lineHeight: 42, marginBottom: 12 },
  heroSubtitle: { fontSize: 16, color: '#94a3b8', lineHeight: 24, marginBottom: 24, fontWeight: '500' },
  mainFeature: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  fireIcon: { fontSize: 24, marginRight: 12 },
  mainFeatureText: { flex: 1, color: '#fbbf24', fontSize: 15, fontWeight: '700', lineHeight: 22, fontStyle: 'italic' },

  // Sections
  section: { backgroundColor: '#ffffff', padding: 24, paddingVertical: 32 },
  sectionTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a', marginBottom: 8 },
  sectionDesc: { fontSize: 15, color: '#64748b', marginBottom: 24, fontWeight: '500' },

  // Cards
  cardsScroll: { paddingRight: 24, gap: 16 },
  card: {
    width: width * 0.70,
    padding: 20,
    borderRadius: 24,
    marginRight: 16,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    backgroundColor: '#fff',
    justifyContent: 'center'
  },
  cardBasica: { borderColor: '#22c55e', shadowColor: '#22c55e' },
  cardMedia: { borderColor: '#3b82f6', shadowColor: '#3b82f6' },
  cardPro: { borderColor: '#a855f7', shadowColor: '#a855f7' },
  cardPremium: { borderColor: '#eab308', shadowColor: '#eab308' },
  
  popularBadge: {
    position: 'absolute',
    top: -12,
    alignSelf: 'center',
    backgroundColor: '#a855f7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  popularBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },

  cardEmoji: { fontSize: 32, marginBottom: 8 },
  cardTitle: { fontSize: 22, fontWeight: '900', color: '#0f172a', marginBottom: 4 },
  cardAporte: { fontSize: 20, fontWeight: '800', color: '#334155' },
  cardPeriodo: { fontSize: 14, fontWeight: '600', color: '#94a3b8' },
  cardDivider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 12 },
  cardResultadoTitle: { fontSize: 14, color: '#64748b', fontWeight: '700', marginBottom: 2 },
  cardResultado: { fontSize: 24, fontWeight: '900', color: '#16a34a' },

  // Security
  securityBlock: {
    backgroundColor: '#f0fdf4',
    padding: 24,
    paddingVertical: 40,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#dcfce7',
  },
  securityHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  securityEmoji: { fontSize: 36, marginRight: 16 },
  securityTitle: { flex: 1, fontSize: 22, fontWeight: '900', color: '#16a34a', lineHeight: 28 },
  securitySubtext: { fontSize: 15, color: '#15803d', fontWeight: '600', marginBottom: 20 },
  securityBulletList: { gap: 12 },
  bulletItem: { flexDirection: 'row', alignItems: 'center' },
  bulletCheck: { color: '#16a34a', fontWeight: '900', fontSize: 18, marginRight: 12 },
  securityBullet: { fontSize: 15, color: '#166534', fontWeight: '700' },

  // Benefits
  benefitRow: { flexDirection: 'row', marginBottom: 24, alignItems: 'center' },
  benefitIconBox: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  benefitIcon: { fontSize: 24 },
  benefitText: { flex: 1 },
  benefitTitle: { fontSize: 17, fontWeight: '800', color: '#0f172a', marginBottom: 4 },
  benefitDesc: { fontSize: 14, color: '#475569', lineHeight: 20 },

  premiumBanner: {
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  premiumEmoji: { fontSize: 32, marginRight: 16 },
  premiumTitle: { color: '#fbbf24', fontSize: 16, fontWeight: '900', marginBottom: 4 },
  premiumDesc: { color: '#94a3b8', fontSize: 13, lineHeight: 18 },

  // Footer
  footer: { backgroundColor: '#ffffff', padding: 24, paddingBottom: Dimensions.get('window').height > 800 ? 40 : 24 },
  ctaButton: {
    backgroundColor: '#16a34a',
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#16a34a',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  ctaButtonText: { color: '#ffffff', fontSize: 18, fontWeight: '900', letterSpacing: 0.5 },
});
