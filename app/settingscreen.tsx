import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, Platform, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";

export default function SettingScreen() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useFocusEffect(
    useCallback(() => {
      checkStatus();
    }, [])
  );

  const checkStatus = async () => {
    const loginStatus = await AsyncStorage.getItem('isLoggedIn');
    setIsLoggedIn(loginStatus === 'true');

    const themeStatus = await AsyncStorage.getItem('isDarkMode');
    if (themeStatus !== null) {
      setIsDarkMode(themeStatus === 'true');
    }
  };

  const toggleTheme = async (value: boolean) => {
    setIsDarkMode(value);
    await AsyncStorage.setItem('isDarkMode', value.toString());
  };

  const handleLogout = () => {
    // Xử lý thông báo xác nhận an toàn cho cả Điện thoại và Web
    if (Platform.OS === 'web') {
      if ((window as any).confirm("Bạn có chắc chắn muốn đăng xuất? Điều này sẽ xóa lịch sử yêu thích.")) {
        performLogout();
      }
    } else {
      Alert.alert("Xác nhận", "Bạn có chắc chắn muốn đăng xuất?", [
        { text: "Hủy", style: "cancel" },
        { text: "Đăng xuất", style: "destructive", onPress: performLogout }
      ]);
    }
  };

  const performLogout = async () => {
    await AsyncStorage.removeItem('isLoggedIn');
    await AsyncStorage.removeItem('favoriteMovies');
    await AsyncStorage.removeItem('username');
    await AsyncStorage.removeItem('isSpecialUser');
    
    // Tải lại trang web để tránh kẹt trạng thái
    if (Platform.OS === 'web') {
      (window as any).location.href = '/';
    } else {
      Alert.alert("Thành công", "Đã đăng xuất tài khoản!");
      router.replace("/" as any);
    }
  };

  const theme = {
    bg: isDarkMode ? '#121212' : '#f1f5f9',
    cardBg: isDarkMode ? '#1e1e1e' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#0f172a',
    border: isDarkMode ? '#333333' : '#e2e8f0'
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={{ color: theme.text, fontSize: 16 }}>{"< Quay lại"}</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Cài đặt</Text>
        <View style={{ width: 80 }} /> 
      </View>

      {/* KHU VỰC CÀI ĐẶT */}
      <View style={styles.section}>
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          
          <View style={[styles.row, { borderBottomWidth: isLoggedIn ? 1 : 0, borderBottomColor: theme.border }]}>
            <View style={styles.rowLeft}>
              <Text style={styles.icon}>🌙</Text>
              <Text style={[styles.rowText, { color: theme.text }]}>Giao diện Sáng / Tối</Text>
            </View>
            <Switch value={isDarkMode} onValueChange={toggleTheme} />
          </View>

          {isLoggedIn && (
            <TouchableOpacity style={styles.row} onPress={handleLogout}>
              <View style={styles.rowLeft}>
                <Text style={styles.icon}>🚪</Text>
                <Text style={[styles.rowText, { color: '#ef4444' }]}>Đăng xuất</Text>
              </View>
            </TouchableOpacity>
          )}

        </View>
      </View>

      {/* KHU VỰC BUTTON GHIM Ở ĐÁY CHO TÀI KHOẢN CHƯA ĐĂNG NHẬP */}
      {!isLoggedIn && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity style={styles.loginBtnBottom} onPress={() => router.push("/loginscreen" as any)}>
            <Text style={styles.loginBtnText}>ĐĂNG NHẬP NGAY</Text>
          </TouchableOpacity>
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative' }, // position relative để định vị đáy
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 50, paddingBottom: 30 },
  backBtn: { padding: 10 },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  section: { marginHorizontal: 20 },
  card: { borderRadius: 15, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, paddingHorizontal: 20 },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  icon: { fontSize: 22, marginRight: 15 },
  rowText: { fontSize: 18, fontWeight: '500' },
  
  // Style cho nút Đăng nhập ghim dưới đáy
  bottomContainer: { position: 'absolute', bottom: 40, left: 20, right: 20 },
  loginBtnBottom: { backgroundColor: '#3b82f6', padding: 16, borderRadius: 15, alignItems: 'center', shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  loginBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});