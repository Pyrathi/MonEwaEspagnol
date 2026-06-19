import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import * as Speech from 'expo-speech';
// 1. On importe les outils vidéo d'Expo
import { useVideoPlayer, VideoView } from 'expo-video';

// Une vidéo MP4 d'exemple en libre accès sur internet
const videoSource = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

export default function App() {
  const [translation, setTranslation] = useState('');
  const [selectedWord, setSelectedWord] = useState('');
  const [showVideo, setShowVideo] = useState(false);
  
  // Un "timer" de référence pour couper la vidéo au bon moment
  const timeoutRef = useRef(null);

  // 2. On initialise le lecteur vidéo d'Expo
  const player = useVideoPlayer(videoSource, (playerInstance) => {
    playerInstance.loop = false;
  });

  // Notre base de données avec les secondes de début (start) et de fin (end)
  const words = [
    { id: 1, es: 'Hola', fr: 'Bonjour / Salut', start: 5, end: 8 },
    { id: 2, es: 'mi', fr: 'mon', start: 14, end: 16 },
    { id: 3, es: 'amigo', fr: 'ami', start: 22, end: 26 },
  ];

  const handlePress = (word) => {
    setSelectedWord(word.es);
    setTranslation(word.fr);
    setShowVideo(true);

    // AUDIO : Prononciation espagnole
    Speech.speak(word.es, { language: 'es' });

    // VIDÉO : Sécurité pour annuler l'ancien chronomètre si on clique vite
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    // On cale la vidéo à la seconde "start" et on la lance
    player.seekTo(word.start);
    player.play();

    // On calcule combien de temps l'extrait doit durer (en millisecondes)
    const duration = (word.end - word.start) * 1000;

    // On crée un chronomètre qui va mettre la vidéo sur pause dès que le temps est écoulé
    timeoutRef.current = setTimeout(() => {
      player.pause();
    }, duration);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>¡Mon EWA Clone! 🇪🇸</Text>
      <Text style={styles.instructions}>Appuie sur un mot pour lancer son extrait vidéo :</Text>
      
      <View style={styles.phraseContainer}>
        {words.map((word) => (
          <TouchableOpacity 
            key={word.id} 
            onPress={() => handlePress(word)} 
            style={styles.wordButton}
          >
            <Text style={styles.wordText}>{word.es}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bulle de traduction */}
      {translation ? (
        <View style={styles.popup}>
          <Text style={styles.popupText}>{selectedWord} = {translation}</Text>
        </View>
      ) : null}

      {/* 3. Le lecteur vidéo qui s'affiche sur le téléphone */}
      {showVideo ? (
        <View style={styles.videoContainer}>
          <VideoView 
            style={styles.video} 
            player={player} 
            allowsFullscreen={false}
            nativeControls={false} // On cache les boutons Play/Pause pour que seul notre code gère la vidéo
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#1e3a8a', marginBottom: 8 },
  instructions: { fontSize: 14, color: '#64748b', marginBottom: 40, textAlign: 'center' },
  phraseContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 30 },
  wordButton: { backgroundColor: '#e0f2fe', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginHorizontal: 5 },
  wordText: { fontSize: 22, color: '#0369a1', fontWeight: '600' },
  popup: { backgroundColor: '#fef08a', padding: 15, borderRadius: 12, width: '80%', alignItems: 'center', marginBottom: 20 },
  popupText: { color: '#854d0e', fontWeight: 'bold', fontSize: 18 },
  
  // Style de la vidéo
  videoContainer: { width: 320, height: 180, borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
  video: { width: '100%', height: '100%' }
});