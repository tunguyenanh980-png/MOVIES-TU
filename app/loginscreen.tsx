import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, Keyboard, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  // Thêm state quản lý giao diện Sáng/Tối
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Tự động đọc cài đặt Sáng/Tối khi mở trang Đăng nhập
  useFocusEffect(
    useCallback(() => {
      const loadTheme = async () => {
        const themeStatus = await AsyncStorage.getItem('isDarkMode');
        if (themeStatus !== null) {
          setIsDarkMode(themeStatus === 'true');
        }
      };
      loadTheme();
    }, [])
  );

  const handleLogin = async () => {
    Keyboard.dismiss(); 
    const validUser = username.trim();
    const validPass = password.trim();

    if (validUser.length > 0 && validPass.length > 0) {
      await AsyncStorage.setItem('isLoggedIn', 'true');
      await AsyncStorage.setItem('username', validUser);

      // Nhận diện tài khoản xịn của Tú
      if (validUser === "Nguyễn Anh Tú" && validPass === "0308231169") {
        await AsyncStorage.setItem('isSpecialUser', 'true');
      } else {
        await AsyncStorage.setItem('isSpecialUser', 'false');
      }

      if (Platform.OS === 'web') {
        (window as any).location.href = '/'; 
      } else {
        router.replace("/" as any);
      }
    } else {
      Alert.alert("Lỗi", "Không hợp lệ. Tên đăng nhập và mật khẩu không được để trống!");
    }
  };

  // Bộ màu động Sáng/Tối cho trang Đăng nhập
  const theme = {
    bgGradient: isDarkMode ? ['#0f172a', '#1e293b'] : ['#f8fafc', '#e2e8f0'],
    cardBg: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
    text: isDarkMode ? '#ffffff' : '#0f172a',
    subText: isDarkMode ? '#cbd5e1' : '#64748b',
    inputBg: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
    borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
  };

  return (
    <LinearGradient colors={theme.bgGradient as any} style={styles.container}>
      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.borderColor }]}>
        <Text style={[styles.title, { color: theme.text }]}>ĐĂNG NHẬP</Text>
        <Text style={[styles.subtitle, { color: theme.subText }]}>Movies NAT - Tính năng Yêu Thích</Text>

        <TextInput
          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.borderColor }]}
          placeholder="Tên đăng nhập (VD: Nguyễn Anh Tú)"
          placeholderTextColor={theme.subText}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none" 
        />

        <TextInput
          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.borderColor }]}
          placeholder="Mật khẩu"
          placeholderTextColor={theme.subText}
          secureTextEntry 
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
          <Text style={styles.loginBtnText}>ĐĂNG NHẬP</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={[styles.cancelBtnText, { color: theme.subText }]}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  card: { width: "100%", padding: 30, borderRadius: 20, borderWidth: 1, alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 5 },
  subtitle: { fontSize: 14, marginBottom: 30 },
  input: { width: "100%", padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, fontSize: 16 },
  loginBtn: { width: "100%", backgroundColor: "#e50914", padding: 15, borderRadius: 12, alignItems: "center", marginTop: 10 },
  loginBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16, letterSpacing: 1 },
  cancelBtn: { marginTop: 20, padding: 10 },
  cancelBtnText: { fontWeight: "bold" }
});