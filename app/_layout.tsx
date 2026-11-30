import { Href, Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import BotaoSuporte from "../components/ui/BotaoSuporte";
import { AuthProvider, useAuth } from "../context/AuthContext";

const ROTAS_PUBLICAS = [
  "(tabs)",
  "index",
  "login",
  "recuperarSenha",
  "termos",
  "privacidade",
  "suporte",
];

function NavegacaoProtegida() {
  const { sessao, carregando } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (carregando) return;

    const listaSegmentos = segments as string[];
    const rotaAtual = listaSegmentos[0] ?? "(tabs)";
    const subRota = listaSegmentos[1];

    const ehRotaPublica =
      ROTAS_PUBLICAS.includes(rotaAtual) &&
      (rotaAtual !== "(tabs)" || !subRota || subRota === "index");

    if (!sessao) {
      if (!ehRotaPublica) {
        router.replace("/login");
      }
      return;
    }

    if (!sessao.perfilCompleto) {
      if (rotaAtual !== "completar-perfil") {
        router.replace("/completar-perfil" as Href);
      }
      return;
    }

    if (
      rotaAtual === "login" ||
      rotaAtual === "completar-perfil" ||
      (rotaAtual === "(tabs)" && (!subRota || subRota === "index"))
    ) {
      router.replace("/home");
    }
  }, [sessao, carregando, segments, router]);

  if (carregando) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <ActivityIndicator size="large" color="#0A3D91" />
      </View>
    );
  }

  return (
    <>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="completar-perfil" options={{ headerShown: false }} />
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>

      <BotaoSuporte />
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <NavegacaoProtegida />
    </AuthProvider>
  );
}