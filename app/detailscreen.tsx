import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from "axios";
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function DetailScreen() {
  const { movieData } = useLocalSearchParams();
  const initialMovie = movieData ? JSON.parse(movieData as string) : null;
  const IMG_URL = "https://image.tmdb.org/t/p/w500";
  const API_KEY = "eed82c0bfd5b0f50725ae09bf4acf431";

  const [movieDetails, setMovieDetails] = useState<any>(initialMovie);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false); 

  const theme = {
    bgGradient: isDarkMode ? ['#4c1d95', '#1e3a8a', '#064e3b'] : ['#ddd6fe', '#bfdbfe', '#a7f3d0'],
    text: isDarkMode ? '#ffffff' : '#0f172a',
    subText: isDarkMode ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.7)',
    btnBg: isDarkMode ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)',
    tagBg: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
    highlight: isDarkMode ? '#facc15' : '#e50914',
  };

  useFocusEffect(
    useCallback(() => {
      checkStatus();
    }, [])
  );

  const checkStatus = async () => {
    // Check Theme
    const storedTheme = await AsyncStorage.getItem('isDarkMode');
    if (storedTheme !== null) setIsDarkMode(storedTheme === 'true');

    // Check Login and Favorites
    const status = await AsyncStorage.getItem('isLoggedIn');
    setIsLoggedIn(status === 'true');
    if (status === 'true') {
      const stored = await AsyncStorage.getItem('favoriteMovies');
      if (stored) {
        const favs = JSON.parse(stored);
        setIsFavorite(favs.some((f: any) => f.id === initialMovie.id));
      }
    }
  };

  useEffect(() => {
    if (initialMovie) fetchExtraDetails();
  }, []);

  const toggleFavorite = async () => {
    const stored = await AsyncStorage.getItem('favoriteMovies');
    let favs = stored ? JSON.parse(stored) : [];
    if (isFavorite) {
      favs = favs.filter((f: any) => f.id !== initialMovie.id);
    } else {
      favs.push(movieDetails);
    }
    await AsyncStorage.setItem('favoriteMovies', JSON.stringify(favs));
    setIsFavorite(!isFavorite);
  };

  const fetchExtraDetails = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`https://api.themoviedb.org/3/movie/${initialMovie.id}?api_key=${API_KEY}&language=vi-VN`);
      setMovieDetails(res.data);
      const vRes = await axios.get(`https://api.themoviedb.org/3/movie/${initialMovie.id}/videos?api_key=${API_KEY}`);
      const trailer = vRes.data.results.find((v: any) => v.type === "Trailer");
      if (trailer) setTrailerKey(trailer.key);
    } catch (e) { console.log(e); } 
    finally { setLoading(false); }
  };

  return (
    <LinearGradient colors={theme.bgGradient as any} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imgContainer}>
          <Image source={{ uri: movieDetails.backdrop_path ? `${IMG_URL}${movieDetails.backdrop_path}` : 'https://via.placeholder.com/800x400' }} style={styles.backdrop} />
          
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()} style={[styles.actionBtn, { backgroundColor: theme.btnBg }]}>
              <Text style={{ color: theme.text, fontWeight: 'bold' }}>{"< Quay lại"}</Text>
            </TouchableOpacity>
            
            {/* KIỂM TRA ĐĂNG NHẬP Ở ĐÂY */}
            {isLoggedIn ? (
              <TouchableOpacity onPress={toggleFavorite} style={[styles.actionBtn, { backgroundColor: theme.btnBg }]}>
                <Text style={{ fontSize: 16 }}>{isFavorite ? "❤️" : "🤍"}</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => router.push("/loginscreen" as any)} style={[styles.actionBtn, { backgroundColor: '#e50914' }]}>
                <Text style={{ fontSize: 14, color: '#fff', fontWeight: 'bold' }}>Đăng nhập</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text, textShadowColor: isDarkMode ? 'rgba(0,0,0,0.5)' : 'transparent' }]}>{movieDetails.title}</Text>
          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { backgroundColor: theme.tagBg, color: theme.text }]}>⭐ {movieDetails.vote_average?.toFixed(1)}</Text>
            <Text style={[styles.metaText, { backgroundColor: theme.tagBg, color: theme.text }]}>📅 {movieDetails.release_date || "Chưa rõ"}</Text>
            {movieDetails.runtime > 0 && <Text style={[styles.metaText, { backgroundColor: theme.tagBg, color: theme.text }]}>⏳ {movieDetails.runtime}m</Text>}
          </View>
          
          {trailerKey && (
            <TouchableOpacity style={styles.trailerBtn} onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${trailerKey}`)}>
              <Text style={styles.trailerBtnText}>▶ XEM TRAILER YOUTUBE</Text>
            </TouchableOpacity>
          )}

          <Text style={[styles.sectionTitle, { color: theme.highlight }]}>Nội dung:</Text>
          {loading ? <ActivityIndicator size="small" color={theme.text} /> : 
            <Text style={[styles.overview, { color: theme.subText }]}>{movieDetails.overview || "Chưa có bản dịch nội dung tiếng Việt."}</Text>
          }
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  imgContainer: { position: "relative" },
  backdrop: { width: "100%", height: 300, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  topBar: { position: "absolute", top: 40, left: 20, right: 20, flexDirection: "row", justifyContent: "space-between" },
  actionBtn: { padding: 10, borderRadius: 12, justifyContent: 'center' },
  content: { padding: 20, top: -20 },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 15, textShadowRadius: 8, elevation: 5 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  metaText: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 15, fontSize: 13, fontWeight: 'bold' },
  trailerBtn: { backgroundColor: "#e50914", padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 25, elevation: 5 },
  trailerBtnText: { color: "#fff", fontWeight: "900", letterSpacing: 1 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  overview: { fontSize: 16, lineHeight: 26, textAlign: 'justify' }
});