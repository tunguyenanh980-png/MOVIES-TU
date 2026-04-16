import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from "axios";
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function HomeScreen() {
  const [movies, setMovies] = useState<any[]>([]);
  const [favoriteMovies, setFavoriteMovies] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'fav'>('all');

  const { tab } = useLocalSearchParams();
  const API_KEY = "eed82c0bfd5b0f50725ae09bf4acf431"; 
  const IMG_URL = "https://image.tmdb.org/t/p/w500"; 

  const theme = {
    bgGradient: isDarkMode ? ['#4c1d95', '#1e3a8a', '#064e3b'] : ['#ddd6fe', '#bfdbfe', '#a7f3d0'],
    text: isDarkMode ? '#ffffff' : '#0f172a',
    subText: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)',
    cardBg: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.8)',
    inputBg: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.7)',
    borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.1)',
    bottomBarBg: isDarkMode ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
    activeColor: isDarkMode ? '#facc15' : '#e50914',
    inactiveColor: isDarkMode ? '#94a3b8' : '#64748b',
  };

  useEffect(() => {
    if (tab === 'fav') setActiveTab('fav');
  }, [tab]);

  useFocusEffect(
    useCallback(() => {
      checkLoginAndLoadFavs();
    }, [])
  );

  const checkLoginAndLoadFavs = async () => {
    const storedTheme = await AsyncStorage.getItem('isDarkMode');
    if (storedTheme !== null) setIsDarkMode(storedTheme === 'true');

    const status = await AsyncStorage.getItem('isLoggedIn');
    setIsLoggedIn(status === 'true');
    
    if (status === 'true') {
      const stored = await AsyncStorage.getItem('favoriteMovies');
      if (stored) setFavoriteMovies(JSON.parse(stored));
    } else {
      setFavoriteMovies([]);
      if (activeTab === 'fav') setActiveTab('all');
    }
  };

  useEffect(() => { fetchPopularMovies(); }, []);

  const fetchPopularMovies = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=vi-VN`);
      setMovies(res.data.results);
    } catch (err) { console.log(err); } finally { setLoading(false); }
  };

  const handleSearch = async () => {
    if (!search.trim()) { fetchPopularMovies(); return; }
    setLoading(true); setActiveTab('all'); 
    try {
      const res = await axios.get(`https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${search}&language=vi-VN`);
      setMovies(res.data.results);
    } catch (err) { console.log(err); } finally { setLoading(false); }
  };

  const handleTabFav = () => {
    if (isLoggedIn) setActiveTab('fav');
    else router.push("/loginscreen" as any);
  };

  const renderItem = ({ item }: any) => {
    return (
      <TouchableOpacity style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.borderColor }]} 
        onPress={() => router.push({ pathname: "/detailscreen" as any, params: { movieData: JSON.stringify(item) } })}>
        <View style={styles.imageWrapper}>
          <Image source={{ uri: item.poster_path ? `${IMG_URL}${item.poster_path}` : 'https://via.placeholder.com/500x750' }} style={styles.poster} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.rating}>⭐ {item.vote_average?.toFixed(1)}/10</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const displayData = activeTab === 'all' ? movies : favoriteMovies;

  return (
    <View style={styles.flexContainer}>
      <LinearGradient colors={theme.bgGradient as any} style={styles.container}>
        
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Movies NAT</Text>
          
          <TouchableOpacity onPress={() => router.push("/settingscreen" as any)} style={[styles.gearBtn, { backgroundColor: theme.inputBg }]}>
            <Text style={{ fontSize: 20 }}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'all' && (
          <View style={styles.searchRow}>
            <TextInput style={[styles.searchInput, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.borderColor }]} 
              placeholder="Tìm tên phim..." placeholderTextColor={theme.subText} value={search} onChangeText={setSearch} onSubmitEditing={handleSearch} />
            <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}><Text style={styles.searchBtnText}>Tìm</Text></TouchableOpacity>
          </View>
        )}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>{activeTab === 'all' ? "Phim Phổ Biến" : "Phim Yêu Thích Của Bạn"}</Text>

        {loading ? <ActivityIndicator size="large" color={theme.text} style={{ marginTop: 50 }} /> : (
          <FlatList data={displayData} keyExtractor={(item) => item.id.toString()} renderItem={renderItem} numColumns={2} showsVerticalScrollIndicator={false}
            columnWrapperStyle={{ justifyContent: 'space-between' }} contentContainerStyle={{ paddingBottom: 100 }} 
            ListEmptyComponent={<Text style={{ color: theme.text, textAlign: 'center', marginTop: 50, fontSize: 16 }}>{activeTab === 'fav' ? "Bạn chưa lưu phim nào." : "Không tìm thấy phim."}</Text>} />
        )}

        <View style={[styles.bottomBar, { backgroundColor: theme.bottomBarBg, borderColor: theme.borderColor }]}>
          <TouchableOpacity style={styles.bottomTab} onPress={() => setActiveTab('all')}>
            <Text style={{ fontSize: 22, marginBottom: 4, opacity: activeTab === 'all' ? 1 : 0.5 }}>🎬</Text>
            <Text style={[styles.bottomTabText, { color: activeTab === 'all' ? theme.activeColor : theme.inactiveColor, fontWeight: activeTab === 'all' ? 'bold' : 'normal' }]}>Trang chủ</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.bottomTab} onPress={handleTabFav}>
            <Text style={{ fontSize: 22, marginBottom: 4, opacity: activeTab === 'fav' ? 1 : 0.5 }}>❤️</Text>
            <Text style={[styles.bottomTabText, { color: activeTab === 'fav' ? theme.activeColor : theme.inactiveColor, fontWeight: activeTab === 'fav' ? 'bold' : 'normal' }]}>Yêu thích</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.bottomTab} onPress={() => router.push(isLoggedIn ? "/profilescreen" as any : "/loginscreen" as any)}>
            <Text style={{ fontSize: 22, marginBottom: 4, opacity: 0.5 }}>👤</Text>
            <Text style={[styles.bottomTabText, { color: theme.inactiveColor }]}>{isLoggedIn ? "Profile" : "Đăng nhập"}</Text>
          </TouchableOpacity>
        </View>

      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  flexContainer: { flex: 1, position: 'relative' },
  container: { flex: 1, paddingHorizontal: 15, paddingTop: 15 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 40, marginBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: "900", letterSpacing: 1 },
  gearBtn: { padding: 10, borderRadius: 12, alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, marginLeft: 5 },
  searchRow: { flexDirection: "row", marginBottom: 20 },
  searchInput: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1 },
  searchBtn: { marginLeft: 10, backgroundColor: "#e50914", justifyContent: "center", paddingHorizontal: 20, borderRadius: 10 },
  searchBtnText: { color: "#fff", fontWeight: "bold" },
  card: { width: "48%", borderRadius: 15, marginBottom: 15, overflow: "hidden", borderWidth: 1 },
  imageWrapper: { position: 'relative' },
  poster: { width: "100%", height: 250, resizeMode: "cover" },
  cardInfo: { padding: 10 },
  title: { fontWeight: "bold", fontSize: 14, marginBottom: 5 },
  rating: { color: "#facc15", fontSize: 13, fontWeight: "600" },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12, paddingBottom: Platform.OS === 'ios' ? 25 : 12, borderTopWidth: 1, borderTopLeftRadius: 20, borderTopRightRadius: 20, elevation: 20, shadowColor: '#000', shadowOffset: { width: 0, height: -5 }, shadowOpacity: 0.1, shadowRadius: 10 },
  bottomTab: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  bottomTabText: { fontSize: 12, marginTop: 2 }
});