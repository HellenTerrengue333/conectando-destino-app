
import { AntDesign } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import * as Google from "expo-auth-session/providers/google";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { mensagemDeErro } from "../services/api";

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

function exibirAlerta(titulo: string, mensagem: string) {
  if (Platform.OS === "web") {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
}

export default function Login() {
  const router = useRouter();
  const { entrar, entrarComGoogle } = useAuth();
  const { width, height } = useWindowDimensions();

  const buzina = useAudioPlayer(require("../assets/sounds/buzina.mp3"));
  const audioStatus = useAudioPlayerStatus(buzina);

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [tocandoBuzina, setTocandoBuzina] = useState(false);
  const [autenticandoGoogle, setAutenticandoGoogle] = useState(false);
  const [bipesTocados, setBipesTocados] = useState(0);
  const processandoFimRef = useRef(false);
  const [proximaRota, setProximaRota] = useState<"/home" | "/completar-perfil">(
    "/home"
  );

  const googleConfigurado = Boolean(
    Platform.OS === "web"
      ? GOOGLE_WEB_CLIENT_ID
      : Platform.OS === "ios"
        ? GOOGLE_IOS_CLIENT_ID || GOOGLE_WEB_CLIENT_ID
        : GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB_CLIENT_ID
  );

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: GOOGLE_WEB_CLIENT_ID || "nao-configurado",
    webClientId: GOOGLE_WEB_CLIENT_ID || "nao-configurado",
    androidClientId:
      GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB_CLIENT_ID || "nao-configurado",
    iosClientId:
      GOOGLE_IOS_CLIENT_ID || GOOGLE_WEB_CLIENT_ID || "nao-configurado",
    selectAccount: true,
  });

  useEffect(() => {
    async function verificarGoogle() {
      if (!response) return;

      if (response.type === "cancel" || response.type === "dismiss") {
        setAutenticandoGoogle(false);
        return;
      }

      if (response.type === "error") {
        setAutenticandoGoogle(false);
        exibirAlerta(
          "Erro no Google",
          response.error?.message ||
            response.params?.error_description ||
            "Não foi possível autenticar sua conta Google."
        );
        return;
      }

      if (response.type !== "success") {
        setAutenticandoGoogle(false);
        return;
      }

      try {
        const idToken =
          response.params?.id_token || response.authentication?.idToken;

        if (!idToken) {
          throw new Error(
            "O Google não retornou o idToken. Confira a configuração do Web Client ID."
          );
        }

        await entrarComGoogle(idToken);
      } catch (error) {
        exibirAlerta("Falha no login", mensagemDeErro(error));
      } finally {
        setAutenticandoGoogle(false);
      }
    }

    verificarGoogle();
  }, [response]);

  useEffect(() => {
    if (!tocandoBuzina) return;

    if (!audioStatus.didJustFinish) {
      processandoFimRef.current = false;
      return;
    }

    if (processandoFimRef.current) return;

    processandoFimRef.current = true;

    if (bipesTocados === 0) {
      setBipesTocados(1);
      buzina.seekTo(0);
      buzina.play();
    } else {
      setTocandoBuzina(false);
      router.replace(proximaRota);
    }
  }, [
    audioStatus.didJustFinish,
    tocandoBuzina,
    bipesTocados,
    proximaRota,
    router,
    buzina,
  ]);

  async function handleEntrar() {
    if (enviando || tocandoBuzina || autenticandoGoogle) return;

    if (!email.trim() || !senha) {
      exibirAlerta("Atenção", "Preencha seu e-mail e sua senha.");
      return;
    }

    try {
      setEnviando(true);
      const sessaoCriada = await entrar(email.trim().toLowerCase(), senha);
      const destino = sessaoCriada.perfilCompleto
        ? "/home"
        : "/completar-perfil";
      setProximaRota(destino);

      try {
        setBipesTocados(0);
        processandoFimRef.current = false;
        setTocandoBuzina(true);
        buzina.seekTo(0);
        buzina.play();
      } catch {
        setTocandoBuzina(false);
        router.replace(destino);
      }
    } catch (error) {
      exibirAlerta("Erro ao entrar", mensagemDeErro(error));
    } finally {
      setEnviando(false);
    }
  }

  async function handleEntrarComGoogle() {
    if (!googleConfigurado) {
      exibirAlerta(
        "Login com Google",
        "Configure EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID no arquivo .env e reinicie o Expo."
      );
      return;
    }

    if (!request || autenticandoGoogle || tocandoBuzina || enviando) return;

    try {
      setAutenticandoGoogle(true);
      await promptAsync();
    } catch {
      setAutenticandoGoogle(false);
      exibirAlerta("Erro", "Não foi possível abrir a autenticação do Google.");
    }
  }

  const isMobile = width < 768;
  const isSmallMobile = width < 380;
  const imageHeight = Math.min(Math.max(height * 0.32, 150), 300);
  const bloqueado = enviando || tocandoBuzina || autenticandoGoogle;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          isMobile ? styles.containerMobile : styles.containerDesktop,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.left,
            isMobile ? { height: imageHeight, flex: 0 } : styles.leftDesktop,
          ]}
        >
          <Image
            source={require("../assets/images/imglogin.png")}
            style={styles.image}
            resizeMode="cover"
          />
        </View>

        <View
          style={[
            styles.right,
            isMobile ? styles.rightMobile : styles.rightDesktop,
            { paddingHorizontal: isSmallMobile ? 16 : 24 },
          ]}
        >
          <View style={[styles.card, { maxWidth: isMobile ? 460 : 430 }]}>
            <Text style={styles.title}>Bem-vindo</Text>
            <Text style={styles.subtitle}>Faça login na sua conta</Text>

            <TextInput
              placeholder="seuemail@exemplo.com"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholderTextColor="#999"
              editable={!bloqueado}
            />

            <TextInput
              placeholder="Senha"
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              placeholderTextColor="#999"
              editable={!bloqueado}
            />

            <TouchableOpacity
              onPress={() => router.push("/recuperarSenha")}
              style={styles.forgotContainer}
              disabled={bloqueado}
            >
              <Text style={styles.forgot}>Esqueceu sua senha?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, bloqueado && styles.buttonDisabled]}
              onPress={handleEntrar}
              activeOpacity={0.85}
              disabled={bloqueado}
            >
              {enviando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  {tocandoBuzina ? "Aguarde..." : "Entrar"}
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.separator}>
              <View style={styles.line} />
              <Text style={styles.sepText}>Ou continue com</Text>
              <View style={styles.line} />
            </View>

            <TouchableOpacity
              style={[
                styles.google,
                autenticandoGoogle && styles.buttonDisabled,
              ]}
              onPress={handleEntrarComGoogle}
              disabled={!request || bloqueado}
              activeOpacity={0.8}
            >
              {autenticandoGoogle ? (
                <ActivityIndicator color="#DB4437" />
              ) : (
                <AntDesign name="google" size={20} color="#DB4437" />
              )}

              <Text style={styles.googleText}>
                {autenticandoGoogle ? "Autenticando..." : "Entrar com Google"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/")}
              disabled={bloqueado}
            >
              <Text style={styles.link}>Não tem uma conta? Cadastre-se</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>
            Ao continuar, você concorda com nossos{" "}
            <Text
              style={styles.linkFooter}
              onPress={() => router.push("/termos")}
            >
              Termos de Serviço
            </Text>{" "}
            e{" "}
            <Text
              style={styles.linkFooter}
              onPress={() => router.push("/privacidade")}
            >
              Política de Privacidade
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  container: { flexGrow: 1, width: "100%" },
  containerMobile: { flexDirection: "column", alignItems: "stretch" },
  containerDesktop: { flexDirection: "row", minHeight: "100%" },
  left: { backgroundColor: "#0A3D91", overflow: "hidden" },
  leftDesktop: { flex: 1, minHeight: 550 },
  image: { width: "100%", height: "100%" },
  right: {
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  rightMobile: { flex: 1, paddingTop: 28, paddingBottom: 24 },
  rightDesktop: { flex: 1, paddingVertical: 40 },
  card: {
    width: "100%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    elevation: 5,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  title: {
    fontSize: 27,
    fontWeight: "bold",
    textAlign: "center",
    color: "#0A3D91",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 26,
    color: "#777777",
  },
  input: {
    width: "100%",
    minHeight: 52,
    backgroundColor: "#F5F7FA",
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#E5E9F0",
    fontSize: 15,
    color: "#222222",
  },
  forgotContainer: {
    alignSelf: "flex-end",
    paddingVertical: 5,
    marginBottom: 14,
  },
  forgot: { color: "#2563EB", fontSize: 13, fontWeight: "500" },
  button: {
    width: "100%",
    minHeight: 52,
    backgroundColor: "#0A3D91",
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  separator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
    width: "100%",
  },
  line: { flex: 1, height: 1, backgroundColor: "#E1E5EB" },
  sepText: { marginHorizontal: 12, color: "#777777", fontSize: 12 },
  google: {
    width: "100%",
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#DDE2E8",
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
  },
  googleText: { color: "#333333", fontSize: 14, fontWeight: "600" },
  link: {
    textAlign: "center",
    marginTop: 22,
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "500",
  },
  footer: {
    width: "100%",
    maxWidth: 430,
    textAlign: "center",
    marginTop: 24,
    fontSize: 11,
    lineHeight: 18,
    color: "#888888",
    paddingHorizontal: 8,
  },
  linkFooter: { color: "#0A3D91", textDecorationLine: "underline" },
});
