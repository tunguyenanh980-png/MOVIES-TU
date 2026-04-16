import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function ProfileScreen() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [username, setUsername] = useState("");
  const [isSpecialUser, setIsSpecialUser] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProfileData();
    }, [])
  );

  const loadProfileData = async () => {
    const themeStatus = await AsyncStorage.getItem('isDarkMode');
    if (themeStatus !== null) setIsDarkMode(themeStatus === 'true');

    const storedName = await AsyncStorage.getItem('username');
    if (storedName) setUsername(storedName);
    
    const specialStatus = await AsyncStorage.getItem('isSpecialUser');
    setIsSpecialUser(specialStatus === 'true');
  };

  const theme = {
    bg: isDarkMode ? '#121212' : '#f1f5f9',
    cardBg: isDarkMode ? '#1e1e1e' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#0f172a',
    subText: isDarkMode ? '#9ca3af' : '#64748b',
    avatarBg: '#8b5cf6', 
    border: isDarkMode ? '#333333' : '#e2e8f0'
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={{ color: theme.text, fontSize: 16 }}>{"< Quay lại"}</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
        <View style={{ width: 80 }} /> 
      </View>

      <View style={styles.profileSection}>
        {isSpecialUser ? (
          <Image source={require('../assets/images/Tu.png')} style={styles.avatarImage} />
        ) : (
          <View style={[styles.avatarCircle, { backgroundColor: theme.avatarBg }]}>
            <Text style={styles.avatarText}>{username ? username.charAt(0).toUpperCase() : "U"}</Text>
          </View>
        )}
        
        <Text style={[styles.profileName, { color: theme.text }]}>{username}</Text>
        
        {isSpecialUser && (
          <Text style={[styles.mssvText, { color: theme.subText }]}>MSSV: 0308231169</Text>
        )}
        
        <Text style={[styles.appVersion, { color: theme.subText }]}>Phiên bản 1.0.0</Text>
      </View>

      <View style={styles.section}>
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <TouchableOpacity 
            style={styles.row} 
            onPress={() => router.replace({ pathname: "/", params: { tab: 'fav' } } as any)}
          >
            <View style={styles.rowLeft}>
              <Text style={styles.icon}>❤️</Text>
              <Text style={[styles.rowText, { color: theme.text }]}>Danh sách Yêu thích</Text>
            </View>
            <Text style={{ color: theme.subText, fontSize: 18 }}>{">"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 50, paddingBottom: 20 },
  backBtn: { padding: 10 },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  profileSection: { alignItems: 'center', marginVertical: 30 },
  avatarImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 15, borderWidth: 3, borderColor: '#8b5cf6' },
  avatarCircle: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarText: { fontSize: 40, color: '#fff', fontWeight: 'bold' },
  profileName: { fontSize: 24, fontWeight: 'bold', marginBottom: 5 },
  mssvText: { fontSize: 16, fontWeight: '600', marginBottom: 5 },
  appVersion: { fontSize: 14, marginBottom: 10 },
  section: { marginHorizontal: 20 },
  card: { borderRadius: 15, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, paddingHorizontal: 20 },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  icon: { fontSize: 22, marginRight: 15 },
  rowText: { fontSize: 18, fontWeight: '500' }
});