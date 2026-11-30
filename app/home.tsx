import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { ResizeMode, Video } from "expo-av";
import { Href, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Alert,
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const router = useRouter();
  const { sair } = useAuth();

  const scale1 = useRef(new Animated.Value(1)).current;
  const scale2 = useRef(new Animated.Value(1)).current;
  const scale3 = useRef(new Animated.Value(1)).current;
  const scale4 = useRef(new Animated.Value(1)).current;

  const brilhoAnim = useRef(new Animated.Value(-200)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(brilhoAnim, {
        toValue: 400,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const confirmarLogout = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Deseja encerrar sua sessão?")) {
        sair();
      }
      return;
    }

    Alert.alert("Sair", "Deseja encerrar sua sessão?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: sair },
    ]);
  };

  const animate = (scale: Animated.Value, route?: Href) => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    if (route) {
      router.push(route);
    }
  };

  const Botao = ({ texto, rota, scale }: any) => (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={() => animate(scale, rota)}
        style={styles.button}
      >
        <Animated.View
          style={[
            styles.brilho,
            {
              transform: [
                { translateX: brilhoAnim },
                { rotate: "25deg" },
              ],
            },
          ]}
        />

        <Text style={styles.text}>{texto}</Text>

        <Ionicons
          name="arrow-forward"
          size={24}
          color="#fff"
        />
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={{ flex: 1 }}>
      <Video
        source={require("../assets/videos/videofundo.mp4")}
        style={StyleSheet.absoluteFillObject}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        isMuted
      />

      <View style={styles.overlay} />

      <View style={styles.header}>
        <Image
          source={require("../assets/images/logoproj.png")}
          style={styles.logo}
        />

        <View style={styles.icons}>
          <TouchableOpacity onPress={() => router.push("/antt")}>
            <MaterialIcons
              name="badge"
              size={34}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/calccombustivel")}>
            <Ionicons
              name="calculator"
              size={34}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/cartasfrete")}>
            <FontAwesome5
              name="file-alt"
              size={30}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/avaliacoes/avaliacoes")}>
            <Ionicons
              name="star"
              size={34}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={confirmarLogout}>
            <Ionicons
              name="log-out-outline"
              size={32}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.container}>
        <Botao
          texto="Carteira do Caminhoneiro"
          rota="/antt"
          scale={scale1}
        />

        <Botao
          texto="Calculadora de Combustível"
          rota="/calccombustivel"
          scale={scale2}
        />

        <Botao
          texto="Cartas Frete"
          rota="/cartasfrete"
          scale={scale3}
        />

        <Botao
          texto="Avaliações"
          rota="/avaliacoes/avaliacoes"
          scale={scale4}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 110,
    backgroundColor: "rgba(10,61,145,0.8)",
    paddingTop: 30,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },

  icons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },

  button: {
    backgroundColor: "rgba(10,61,145,0.85)",
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
    overflow: "hidden",
  },

  brilho: {
    position: "absolute",
    width: 80,
    height: 200,
    backgroundColor: "rgba(255,255,255,0.25)",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
  },

  text: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});