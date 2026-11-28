
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  useWindowDimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { AntDesign } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;

const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

const GOOGLE_IOS_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

type UsuarioGoogle = {
  id: string;
  name: string;
  email: string;
  picture?: string;
  verified_email?: boolean;
};

export default function Login() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const buzina = useAudioPlayer(
    require("../assets/sounds/buzina.mp3")
  );

  const audioStatus = useAudioPlayerStatus(buzina);

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [tocandoBuzina, setTocandoBuzina] = useState(false);
  const [autenticandoGoogle, setAutenticandoGoogle] = useState(false);

  const [usuarioGoogle, setUsuarioGoogle] =
    useState<UsuarioGoogle | null>(null);

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    webClientId: GOOGLE_WEB_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
    scopes: ["openid", "profile", "email"],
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

        Alert.alert(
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
        const accessToken = response.authentication?.accessToken;

        if (!accessToken) {
          throw new Error(
            "O Google não retornou o token de autenticação. Confira os clientes OAuth."
          );
        }

        const respostaUsuario = await fetch(
          "https://www.googleapis.com/oauth2/v2/userinfo",
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (!respostaUsuario.ok) {
          throw new Error(
            "Não foi possível obter os dados da sua conta Google."
          );
        }

        const usuario: UsuarioGoogle = await respostaUsuario.json();

        if (!usuario.id || !usuario.email) {
          throw new Error(
            "O Google não retornou os dados necessários da conta."
          );
        }

        setUsuarioGoogle(usuario);

        console.log("Autenticação Google concluída:", {
          id: usuario.id,
          nome: usuario.name,
          email: usuario.email,
        });

        router.replace("/home");
      } catch (error) {
        console.error("Erro na autenticação Google:", error);

        Alert.alert(
          "Falha no login",
          error instanceof Error
            ? error.message
            : "Não foi possível concluir o login com Google."
        );
      } finally {
        setAutenticandoGoogle(false);
      }
    }

    verificarGoogle();
  }, [response]);

  useEffect(() => {
    if (!tocandoBuzina) return;

    if (audioStatus.didJustFinish) {
      setTocandoBuzina(false);
      router.replace("/home");
    }
  }, [audioStatus.didJustFinish, tocandoBuzina]);

  async function entrar() {
    if (!email.trim() || !senha || tocandoBuzina) {
      return;
    }

    try {
      setTocandoBuzina(true);
      buzina.seekTo(0);
      buzina.play();
    } catch (error) {
      setTocandoBuzina(false);
      router.replace("/home");
    }
  }

  async function entrarComGoogle() {
    if (!request || autenticandoGoogle || tocandoBuzina) {
      return;
    }

    if (
      Platform.OS === "android" &&
      !GOOGLE_ANDROID_CLIENT_ID
    ) {
      Alert.alert(
        "Configuração necessária",
        "O ID OAuth do Android não foi configurado no arquivo .env."
      );
      return;
    }

    if (Platform.OS === "web" && !GOOGLE_WEB_CLIENT_ID) {
      Alert.alert(
        "Configuração necessária",
        "O ID OAuth da Web não foi configurado no arquivo .env."
      );
      return;
    }

    try {
      setAutenticandoGoogle(true);

      const resultado = await promptAsync();

      if (
        resultado.type === "cancel" ||
        resultado.type === "dismiss"
      ) {
        setAutenticandoGoogle(false);
      } else if (resultado.type === "error") {
        setAutenticandoGoogle(false);

        Alert.alert(
          "Erro no Google",
          resultado.error?.message ||
            resultado.params?.error_description ||
            "Não foi possível entrar com Google."
        );
      }
    } catch (error) {
      setAutenticandoGoogle(false);

      console.error("Erro ao abrir autenticação Google:", error);

      Alert.alert(
        "Erro",
        "Não foi possível abrir a autenticação do Google."
      );
    }
  }

  const isMobile = width < 768;
  const isSmallMobile = width < 380;

  const imageHeight = Math.min(
    Math.max(height * 0.32, 150),
    300
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          isMobile
            ? styles.containerMobile
            : styles.containerDesktop,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.left,
            isMobile
              ? { height: imageHeight, flex: 0 }
              : styles.leftDesktop,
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
            {
              paddingHorizontal: isSmallMobile ? 16 : 24,
            },
          ]}
        >
          <View
            style={[
              styles.card,
              { maxWidth: isMobile ? 460 : 430 },
            ]}
          >
            <Text style={styles.title}>Bem-vindo</Text>

            <Text style={styles.subtitle}>
              Faça login na sua conta
            </Text>

            <TextInput
              placeholder="seuemail@exemplo.com"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholderTextColor="#999"
            />

            <TextInput
              placeholder="Senha"
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              placeholderTextColor="#999"
            />

            <TouchableOpacity
              onPress={() => router.push("/recuperarSenha")}
              style={styles.forgotContainer}
              disabled={tocandoBuzina || autenticandoGoogle}
            >
              <Text style={styles.forgot}>
                Esqueceu sua senha?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                tocandoBuzina && styles.buttonDisabled,
              ]}
              onPress={entrar}
              activeOpacity={0.85}
              disabled={tocandoBuzina || autenticandoGoogle}
            >
              <Text style={styles.buttonText}>
                {tocandoBuzina ? "Aguarde..." : "Entrar"}
              </Text>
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
              onPress={entrarComGoogle}
              disabled={
                !request ||
                autenticandoGoogle ||
                tocandoBuzina
              }
              activeOpacity={0.8}
            >
              {autenticandoGoogle ? (
                <ActivityIndicator color="#DB4437" />
              ) : (
                <AntDesign
                  name="google"
                  size={20}
                  color="#DB4437"
                />
              )}

              <Text style={styles.googleText}>
                {autenticandoGoogle
                  ? "Autenticando..."
                  : "Entrar com Google"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/")}
              disabled={tocandoBuzina || autenticandoGoogle}
            >
              <Text style={styles.link}>
                Não tem uma conta? Cadastre-se
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>
            Ao continuar, você concorda com nossos{" "}
            <Text style={styles.linkFooter}>
              Termos de Serviço
            </Text>
            {" "}e{" "}
            <Text style={styles.linkFooter}>
              Política de Privacidade
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  container: {
    flexGrow: 1,
    width: "100%",
  },

  containerMobile: {
    flexDirection: "column",
    alignItems: "stretch",
  },

  containerDesktop: {
    flexDirection: "row",
    minHeight: "100%",
  },

  left: {
    backgroundColor: "#0A3D91",
    overflow: "hidden",
  },

  leftDesktop: {
    flex: 1,
    minHeight: 550,
  },

  image: {
    width: "100%",
    height: "100%",
  },

  right: {
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },

  rightMobile: {
    flex: 1,
    paddingTop: 28,
    paddingBottom: 24,
  },

  rightDesktop: {
    flex: 1,
    paddingVertical: 40,
  },

  card: {
    width: "100%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    elevation: 5,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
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

  forgot: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "500",
  },

  button: {
    width: "100%",
    minHeight: 52,
    backgroundColor: "#0A3D91",
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  separator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
    width: "100%",
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#E1E5EB",
  },

  sepText: {
    marginHorizontal: 12,
    color: "#777777",
    fontSize: 12,
  },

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

  googleText: {
    color: "#333333",
    fontSize: 14,
    fontWeight: "600",
  },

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

  linkFooter: {
    color: "#0A3D91",
    textDecorationLine: "underline",
  },
});
