import React, { useState } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";
import { cropImage } from "./utils/CropHelper";
import * as ImageManipulator from "expo-image-manipulator";
export default function PreviewScreen({ route }: any) {
  const navigation = useNavigation<any>();
  const { uri } = route.params;
  const [history, setHistory] = useState<string[]>([uri]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentImage = history[currentIndex];
  const pushToHistory = (newUri: string) => {
    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push(newUri);
    setHistory(newHistory);
    setCurrentIndex(newHistory.length - 1);
  };
  const undo = () => currentIndex > 0 && setCurrentIndex(currentIndex - 1);
  const redo = () =>
    currentIndex < history.length - 1 && setCurrentIndex(currentIndex + 1);
  const handleCrop = async () => {
    const cropped = await cropImage(currentImage);
    if (cropped) pushToHistory(cropped);
  };
  const share = async () =>
    currentImage && (await Sharing.shareAsync(currentImage));
  const saveImage = async () => {
    const permission = await MediaLibrary.requestPermissionsAsync();
    if (permission.granted) {
      await MediaLibrary.saveToLibraryAsync(currentImage);
      Alert.alert("Saved", "Image saved to gallery!");
    } else Alert.alert("Permission denied");
  };
  const enhanceImage = async () => {
    let formData = new FormData();
    formData.append("image", {
      uri: currentImage,
      type: "image/jpeg",
      name: "photo.jpg",
    });

    const res = await fetch("http://192.168.0.110:5000/enhance-image", {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const data = await res.json();
    console.log("Enhanced result:", data);

    if (data.enhanced_url) {
      pushToHistory(data.enhanced_url);
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: currentImage }}
        style={styles.fullImage}
        resizeMode="contain"
      />
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Preview</Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={share} style={styles.shareBtn}>
            <Ionicons name="share-social" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={saveImage} style={styles.shareBtn}>
            <Ionicons name="download-outline" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
      {/* Bottom Toolbar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.toolBtn} onPress={enhanceImage}>
          <MaterialIcons name="auto-fix-high" size={24} color="#fff" />
          <Text style={styles.toolText}>Enhance</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolBtn} onPress={handleCrop}>
          <MaterialIcons name="crop" size={24} color="#fff" />
          <Text style={styles.toolText}>Crop</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.toolBtn}
          onPress={undo}
          disabled={currentIndex === 0}
        >
          <Ionicons
            name="arrow-undo"
            size={24}
            color={currentIndex === 0 ? "#888" : "#fff"}
          />
          <Text style={styles.toolText}>Undo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.toolBtn}
          onPress={redo}
          disabled={currentIndex === history.length - 1}
        >
          <Ionicons
            name="arrow-redo"
            size={24}
            color={currentIndex === history.length - 1 ? "#888" : "#fff"}
          />
          <Text style={styles.toolText}>Redo</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  fullImage: { flex: 1, width: "100%", height: "100%" },
  topBar: {
    position: "absolute",
    top: 50,
    left: 10,
    right: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { fontSize: 20, fontWeight: "600", color: "#fff" },
  backBtn: { backgroundColor: "#00000088", padding: 8, borderRadius: 30 },
  shareBtn: {
    backgroundColor: "#00000088",
    padding: 8,
    borderRadius: 30,
    marginLeft: 10,
  },
  bottomBar: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  toolBtn: {
    backgroundColor: "#555",
    width: 80,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  toolText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
    marginTop: 4,
    textAlign: "center",
  },
});
