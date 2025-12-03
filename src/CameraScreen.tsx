import React, { useRef, useEffect, useState } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  Animated,
  Easing,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

export default function CameraScreen() {
  const navigation = useNavigation<any>();
  const cameraRef = useRef<CameraView>(null);

  const [flash, setFlash] = useState<"off" | "on">("off");
  const [galleryImage, setGalleryImage] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();

  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Animate the camera icon
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.15,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        setFlash("off");
      };
    }, [])
  );

  // ❗ Single permission check only (SAFE)
  if (!permission) {
    return <Text>Loading...</Text>;
  }

  // ❗ If permission denied — show request UI
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <TouchableOpacity
          style={styles.startBtn}
          onPress={async () => {
            const res = await requestPermission();
            if (res.granted) setShowCamera(true);
          }}
        >
          <Ionicons name="camera" size={32} color="#fff" />
          <Text style={styles.startText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!showCamera) {
    return (
      <ImageBackground
        source={require("../assets/icon.png")}
        resizeMode="cover"
        style={{ flex: 1 }}
      >
        {/* Dark overlay */}
        <View style={styles.overlay} />

        {/* Top Title */}
        <View style={styles.topWelcomeWrapper}>
          <Text style={styles.welcomeTitle}>Welcome!</Text>
          <Text style={styles.welcomeSub}>
            Ready to scan, capture & create?
          </Text>
        </View>

        {/* Bottom Action */}
        <View style={styles.bottomIntroWrapper}>
          <Animated.View
            style={{
              transform: [{ scale: scaleAnim }],
              backgroundColor: "#000000aa",
              padding: 25,
              borderRadius: 80,
              borderWidth: 3,
              borderColor: "#00e0ff",
              shadowColor: "#00e0ff",
              shadowOpacity: 0.8,
              shadowRadius: 20,
              elevation: 10,
            }}
          >
            <TouchableOpacity onPress={() => setShowCamera(true)}>
              <Ionicons name="camera" size={55} color="#00e0ff" />
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            style={styles.openBtnNew}
            onPress={() => setShowCamera(true)}
          >
            <Text style={styles.openTextNew}>Open Camera</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    );
  }

  // Regular camera screen
  const capture = async () => {
    try {
      const photo = await cameraRef.current?.takePictureAsync();
      if (photo) navigation.navigate("Preview", { uri: photo.uri });
    } catch (error) {
      console.log("Capture Error:", error);
    }
  };

  const pickFromGallery = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!res.canceled) {
      const uri = res.assets[0].uri;
      setGalleryImage(uri);
      navigation.navigate("Preview", { uri });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <StatusBar style="light" />

      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing="back"
        mode="picture"
        flash={flash}
        enableTorch={flash === "on"}
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity onPress={pickFromGallery}>
          {galleryImage ? (
            <Image
              source={{ uri: galleryImage }}
              style={styles.galleryPreview}
            />
          ) : (
            <View style={styles.galleryBox}>
              <Ionicons name="image" size={30} color="#888" />
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.captureBtn} onPress={capture}>
          <Ionicons name="camera" size={38} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.flashBtn}
          onPress={() => setFlash(flash === "off" ? "on" : "off")}
        >
          <MaterialIcons
            name={flash === "off" ? "flashlight-off" : "flashlight-on"}
            size={28}
            color="#fff"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  startBtn: {
    backgroundColor: "#333",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  startText: {
    color: "#fff",
    marginTop: 10,
    fontSize: 16,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },

  openBtn: {
    marginTop: 30,
    backgroundColor: "#ffffff",
    paddingVertical: 14,
    paddingHorizontal: 35,
    borderRadius: 30,
    elevation: 5,
  },

  openText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "600",
  },

  bottomBar: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  captureBtn: {
    width: 90,
    height: 90,
    backgroundColor: "#000000bb",
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },

  flashBtn: {
    width: 60,
    height: 60,
    backgroundColor: "#000000bb",
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#fff",
  },

  galleryBox: {
    width: 50,
    height: 50,
    backgroundColor: "#000000bb",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#fff",
  },

  galleryPreview: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  topWelcomeWrapper: {
    marginTop: 80,
    alignItems: "center",
    paddingHorizontal: 20,
  },
  welcomeTitle: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowRadius: 10,
  },
  welcomeSub: {
    color: "#ddd",
    fontSize: 16,
    marginTop: 6,
  },

  // BOTTOM SECTION
  bottomIntroWrapper: {
    position: "absolute",
    bottom: 80,
    width: "100%",
    alignItems: "center",
  },

  openBtnNew: {
    marginTop: 25,
    backgroundColor: "#00e0ff",
    paddingVertical: 14,
    paddingHorizontal: 45,
    borderRadius: 35,
    elevation: 5,
    shadowColor: "#00e0ff",
    shadowOpacity: 0.6,
    shadowRadius: 10,
  },

  openTextNew: {
    color: "#000",
    fontSize: 18,
    fontWeight: "600",
  },
});
