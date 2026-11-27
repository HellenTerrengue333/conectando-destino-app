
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
} from "react-native";
import { useRouter } from "expo-router";
import { AntDesign } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import { useAudioPlayer } from "expo-audio";

WebBrowser.maybeCompleteAuthSession();

export default function Login() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const buzina = useAudioPlayer(require("../assets/sounds/buzina.mp3"));

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const redirectUri = AuthSession.makeRedirectUri();

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId:
      "1022953246062-lgavslvlkq7m4u65p01b03t73rrmg8hv.apps.googleusercontent.com",
    webClientId:
      "1022953246062-lgavslvlkq7m4u65p01b03t73rrmg8hv.apps.googleusercontent.com",
    androidClientId:
      "1022953246062-lgavslvlkq7m4u65p01b03t73rrmg8hv.apps.googleusercontent.com",
    iosClientId:
      "1022953246062-lgavslvlkq7m4u65p01b03t73rrmg8hv.apps.googleusercontent.com",
    redirectUri,
  });

  useEffect(() => {
    if (response?.type === "success") {
      router.replace("/home");
    }
  }, [response]);

  function entrar() {
    if (!email || !senha) return;

    buzina.seekTo(0);
    buzina.play();

    router.replace("/home");
  }

  const isMobile = width < 768;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          isMobile && styles.containerMobile,
          { flexGrow: 1 },
        ]}
      >
        <View style={styles.left}>
          <Image
            source={require("../assets/images/imglogin.png")}
            style={styles.image}
          />
        </View>

        <View style={styles.right}>
          <View style={styles.card}>
            <Text style={styles.title}>Bem-vindo</Text>
            <Text style={styles.subtitle}>Faça login na sua conta</Text>

            <TextInput
              placeholder="seuemail@exemplo.com"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
            />

            <TextInput
              placeholder="Senha"
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
            />

            <TouchableOpacity onPress={() => router.push("/recuperarSenha")}>
              <Text style={styles.forgot}>Esqueceu sua senha?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={entrar}>
              <Text style={styles.buttonText}>Entrar</Text>
            </TouchableOpacity>

            <View style={styles.separator}>
              <View style={styles.line} />
              <Text style={styles.sepText}>Ou continue com</Text>
              <View style={styles.line} />
            </View>

            <TouchableOpacity
              style={styles.google}
              onPress={() => promptAsync()}
              disabled={!request}
            >
              <AntDesign name="google" size={20} color="#DB4437" />
              <Text style={styles.googleText}>Entrar com Google</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push("/")}>
              <Text style={styles.link}>
                Não tem uma conta? Cadastre-se
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>
            Ao continuar, você concorda com nossos{" "}
            <Text style={styles.linkFooter}>Termos de Serviço</Text> e{" "}
            <Text style={styles.linkFooter}>Política de Privacidade</Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
  },
  containerMobile: {
    flexDirection: "column",
  },
  left: {
    flex: 1,
    backgroundColor: "#000",
    minHeight: 250,
  },
  right: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 20,
    color: "#666",
  },
  input: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  forgot: {
    textAlign: "right",
    marginBottom: 10,
    color: "#2563eb",
  },
  button: {
    backgroundColor: "#0a3d91",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  separator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 15,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#ddd",
  },
  sepText: {
    marginHorizontal: 10,
    color: "#666",
  },
  google: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleText: {
    color: "#000",
    fontWeight: "500",
  },
  link: {
    textAlign: "center",
    marginTop: 15,
    color: "#2563eb",
  },
  footer: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 12,
    color: "#777",
    paddingBottom: 30,
  },
  linkFooter: {
    color: "#0a3d91",
    textDecorationLine: "underline",
  },
});
