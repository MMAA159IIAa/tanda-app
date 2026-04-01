import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView } from 'react-native';
import { BASE_URL } from '../config/api';
import TrustScreen from './TrustScreen';


export default function LoginScreen({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [telefono, setTelefono] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorVisible, setErrorVisible] = useState('');
  const [showTrust, setShowTrust] = useState(false);

  const handleAuth = async () => {
    console.log("Intentando autenticación...", { isRegistering, telefono });
    setErrorVisible('');
    if (!telefono || !password) {
      setErrorVisible('Llena todos los campos');
      return;
    }
    setLoading(true);

    try {
      const endpoint = isRegistering ? 'register' : 'login';
      const bodyData = isRegistering ? { nombre, telefono, email, password } : { telefono, password };

      // Usando 127.0.0.1 para evitar rollos de localhost en Windows
      const response = await fetch(`${BASE_URL}/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error("Error en respuesta:", data);
        throw new Error(data.error || 'Error al conectar con el servidor.');
      }
      console.log("Respuesta exitosa:", data);

      if (isRegistering) {
        if (typeof window !== 'undefined' && window.alert) {
          window.alert('¡Cuenta Creada! Registro exitoso.');
          onLogin(data.user);
        } else {
          Alert.alert('¡Cuenta Creada!', 'Registro exitoso.', [
            { text: 'Entrar', onPress: () => onLogin(data.user) }
          ]);
        }
      } else {
        onLogin(data.user);
      }
    } catch (e) {
      console.error("Error crítico en fetch:", e);
      setErrorVisible(e.message);
      if (typeof window !== 'undefined' && window.alert) window.alert('Error: ' + e.message);
      else Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!telefono) {
      if (typeof window !== 'undefined' && window.alert) window.alert('Escribe tu teléfono primero.');
      else Alert.alert('Teléfono Requerido', 'Por favor ingresa tu número para continuar.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefono })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al solicitar recuperación.');
      if (typeof window !== 'undefined' && window.alert) window.alert(data.message);
      else Alert.alert('Recuperación', data.message);
    } catch (e) {
      if (typeof window !== 'undefined' && window.alert) window.alert('Error: ' + e.message);
      else Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  if (showTrust) {
    return <TrustScreen onContinue={() => setShowTrust(false)} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        {/* 1. HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Tandas seguras,{"\n"}sin riesgos</Text>
          <Text style={styles.subtitle}>Tu dinero siempre está protegido</Text>
        </View>
        
        {/* 2. FORMULARIO */}
        <View style={styles.formView}>
          {isRegistering && (
            <TextInput
              style={styles.input}
              placeholder="Tu Nombre (Ej. María)"
              value={nombre}
              onChangeText={setNombre}
              autoCapitalize="words"
              placeholderTextColor="#94a3b8"
            />
          )}

          {isRegistering && (
            <TextInput
              style={styles.input}
              placeholder="📧 Tu Email (Ej. maria@mail.com)"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#94a3b8"
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="📱 Teléfono a 10 dígitos"
            value={telefono}
            onChangeText={setTelefono}
            keyboardType="phone-pad"
            maxLength={10}
            placeholderTextColor="#94a3b8"
          />

          <TextInput
            style={styles.input}
            placeholder="🔒 Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor="#94a3b8"
          />

          {/* 5. LINK EXTRA */}
          {!isRegistering && (
            <TouchableOpacity style={styles.forgotBtn} onPress={handleForgotPassword}>
              <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>
          )}

          {/* Botones de acción */}

          {/* 3. BOTONES */}
          <TouchableOpacity 
            style={[styles.mainButton, loading && {opacity: 0.5}]} 
            onPress={handleAuth}
            disabled={loading}
          >
            <Text style={styles.mainButtonText}>
              {loading ? 'Procesando...' : (isRegistering ? 'Crear mi cuenta gratis' : 'Iniciar sesión')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton} 
            onPress={() => {
              if (!isRegistering) {
                setShowTrust(true);
              }
              setIsRegistering(!isRegistering);
              setNombre('');
              setTelefono('');
              setPassword('');
              setEmail('');
            }}
          >
            <Text style={styles.secondaryButtonText}>
              {isRegistering ? 'Ya tengo cuenta. Entrar' : '¿Nueva en Tandas? Crear cuenta'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={{marginTop: 10, alignSelf: 'center'}} 
            onPress={async () => {
               try {
                 const res = await fetch(`${BASE_URL}/api/auth/login`, { method: 'POST', body: '{}', headers: {'Content-Type': 'application/json'} });
                 const msg = res.ok ? '✅ Servidor Online' : '❌ Error de API';
                 if (typeof window !== 'undefined' && window.alert) window.alert(msg);
                 else Alert.alert('Conexión', msg);
               } catch(e) {
                 const msg = '🔴 Servidor no responde (Verifica tu conexión)';
                 if (typeof window !== 'undefined' && window.alert) window.alert(msg);
                 else Alert.alert('Conexión', msg);
               }
            }}
          >
            <Text style={{color: '#94a3b8', fontSize: 12}}>Probar conexión con servidor</Text>
          </TouchableOpacity>
        </View>

        {/* 4. ELEMENTO DE CONFIANZA */}
        <View style={styles.trustBadge}>
          <Text style={styles.trustIcon}>🔐</Text>
          <Text style={styles.trustText}>Sistema con protección de pagos integrada</Text>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ffffff' },
  container: { flex: 1, paddingHorizontal: 28, justifyContent: 'space-between' },
  
  header: { marginTop: 60, alignItems: 'center' },
  title: { fontSize: 34, fontWeight: '900', color: '#16a34a', textAlign: 'center', lineHeight: 42 },
  subtitle: { fontSize: 17, color: '#64748b', marginTop: 12, textAlign: 'center', fontWeight: '500' },
  
  formView: { width: '100%', marginTop: 20 },
  input: { 
    backgroundColor: '#f8fafc', 
    padding: 18, 
    borderRadius: 14, 
    marginBottom: 16, 
    borderWidth: 1.5, 
    borderColor: '#e2e8f0',
    fontSize: 16,
    color: '#0f172a'
  },
  
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 24, marginTop: -4 },
  forgotText: { color: '#16a34a', fontWeight: '700', fontSize: 14 },
  
  mainButton: { 
    backgroundColor: '#16a34a', 
    padding: 18, 
    borderRadius: 14, 
    alignItems: 'center', 
    shadowColor: '#16a34a', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 8, 
    elevation: 4 
  },
  mainButtonText: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' },
  
  secondaryButton: { marginTop: 24, alignItems: 'center', padding: 10 },
  secondaryButtonText: { color: '#64748b', fontSize: 16, fontWeight: '700' },
  
  trustBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0fdf4', padding: 16, borderRadius: 12, marginBottom: 30, borderWidth: 1, borderColor: '#dcfce7' },
  trustIcon: { fontSize: 22, marginRight: 10 },
  trustText: { color: '#15803d', fontWeight: '800', fontSize: 13, flexShrink: 1, textAlign: 'center' }
});
