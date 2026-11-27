
import { FontAwesome5 } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import { Stack, useRouter, Link } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Easing,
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

WebBrowser.maybeCompleteAuthSession();

export default function Register() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [aceitouTermos, setAceitouTermos] = useState(false);

  const translateX = useRef(new Animated.Value(0)).current;

  const redirectUri = "https://auth.expo.io/@ryana/conectandodestinoapp";

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId:
      "1022953246062-lgavlvlkq7m4u65p01b03t73rrmg8hv.apps.googleusercontent.com",
    webClientId:
      "1022953246062-lgavlvlkq7m4u65p01b03t73rrmg8hv.apps.googleusercontent.com",
    redirectUri,
  });

  const isSmallMobile = width < 380;
  const isMobile = width < 768;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: width + 350,
        duration: 7000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    translateX.setValue(-350);
    animation.start();

    return () => {
      animation.stop();
    };
  }, [width, translateX]);

  useEffect(() => {
    if (response?.type === "success") {
      router.replace("/home");
    }
  }, [response, router]);

  const validarSenha = (senha: string) => {
    const regex = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{1,10}$/;
    return regex.test(senha);
  };

  const handleRegister = () => {
    if (!nome.trim() || !email.trim() || !senha || !confirmarSenha) {
      Alert.alert("Erro", "Preencha todos os campos");
      return;
    }

    if (!validarSenha(senha)) {
      Alert.alert(
        "Senha inválida",
        "Máximo 10 caracteres, 1 letra maiúscula e 1 caractere especial"
      );
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert("Erro", "As senhas não coincidem");
      return;
    }

    if (!aceitouTermos) {
      Alert.alert(
        "Aceite obrigatório",
        "Você precisa ler e aceitar os Termos de Uso e a Política de Privacidade para continuar."
      );
      return;
    }

    Alert.alert("Sucesso", "Conta criada!");
    router.replace("/login");
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { minHeight: height },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.background}>
            <View
              style={[
                styles.card,
                {
                  width: isMobile ? "100%" : "90%",
                  maxWidth: 480,
                  padding: isSmallMobile ? 18 : 24,
                },
              ]}
            >
              <Image
                source={require("../../assets/images/logoproj.png")}
                style={[
                  styles.logo,
                  {
                    width: isSmallMobile ? 125 : 155,
                    height: isSmallMobile ? 125 : 155,
                  },
                ]}
                resizeMode="contain"
              />

              <View style={styles.estradaContainer}>
                <View style={styles.estrada}>
                  <View style={styles.faixa} />
                </View>

                <Animated.View
                  style={[
                    styles.caminhaoRow,
                    { transform: [{ translateX }] },
                  ]}
                >
                  {[1, 2, 3, 4, 5].map((item) => (
                    <FontAwesome5
                      key={item}
                      name="truck"
                      size={25}
                      color="#60a5fa"
                      style={{ marginRight: 40 }}
                    />
                  ))}
                </Animated.View>
              </View>

              <Text style={styles.title}>Criar Conta</Text>

              <Text style={styles.subtitle}>
                Preencha seus dados para começar
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Nome Completo"
                placeholderTextColor="#999"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
              />

              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <TextInput
                style={styles.input}
                placeholder="Senha"
                placeholderTextColor="#999"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry
              />

              <Text style={styles.infoSenha}>
                Máx. 10 caracteres, 1 letra maiúscula e 1 caractere especial
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Confirmar Senha"
                placeholderTextColor="#999"
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                secureTextEntry
              />

              {/* ACEITE DOS TERMOS */}
              <View style={styles.termosContainer}>
                <TouchableOpacity
                  style={[
                    styles.checkbox,
                    aceitouTermos && styles.checkboxMarcado,
                  ]}
                  onPress={() => setAceitouTermos(!aceitouTermos)}
                  activeOpacity={0.8}
                >
                  {aceitouTermos && (
                    <FontAwesome5
                      name="check"
                      size={12}
                      color="#ffffff"
                    />
                  )}
                </TouchableOpacity>

                <View style={styles.termosTextoContainer}>
                  <Text style={styles.termosTexto}>
                    Li e concordo com os{" "}
                    <Link
                      href="/termos"
                      style={styles.termosDestaque}
                    >
                      Termos de Uso
                    </Link>
                    {" "}e a{" "}
                    <Link
                      href="/privacidade"
                      style={styles.termosDestaque}
                    >
                      Política de Privacidade
                    </Link>
                    {" "}do Conectando Destinos.
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={handleRegister}
                activeOpacity={0.85}
              >
                <Text style={styles.buttonText}>Cadastrar</Text>
              </TouchableOpacity>

              <View style={styles.separator}>
                <View style={styles.line} />
                <Text style={styles.separatorText}>OU</Text>
                <View style={styles.line} />
              </View>

              <TouchableOpacity
                style={[
                  styles.googleButton,
                  !request && styles.googleButtonDisabled,
                ]}
                onPress={() => promptAsync()}
                disabled={!request}
                activeOpacity={0.8}
              >
                <Image
                  source={{
                    uri: "https://developers.google.com/identity/images/g-logo.png",
                  }}
                  style={styles.googleIcon}
                />
                <Text style={styles.googleText}>
                  Entrar com Google
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.replace("/login")}
                activeOpacity={0.7}
              >
                <Text style={styles.link}>
                  Já tem uma conta? Entrar
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.footer}>
              Conectando Destinos
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },

  scrollContent: {
    flexGrow: 1,
  },

  background: {
    flexGrow: 1,
    minHeight: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 25,
    paddingHorizontal: 16,
    backgroundColor: "#f1f5f9",
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    alignSelf: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },

  logo: {
    alignSelf: "center",
    marginBottom: 5,
  },

  estradaContainer: {
    height: 55,
    justifyContent: "center",
    marginBottom: 12,
    overflow: "hidden",
  },

  estrada: {
    height: 18,
    backgroundColor: "#263238",
    borderRadius: 10,
    justifyContent: "center",
    overflow: "hidden",
  },

  faixa: {
    height: 3,
    width: "100%",
    backgroundColor: "#ffffff",
  },

  caminhaoRow: {
    position: "absolute",
    left: 0,
    top: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0a3d91",
    textAlign: "center",
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 22,
  },

  input: {
    width: "100%",
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#dbe2ea",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1e293b",
    marginBottom: 12,
  },

  infoSenha: {
    fontSize: 11,
    color: "#64748b",
    marginTop: -5,
    marginBottom: 12,
    paddingHorizontal: 3,
  },

  termosContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 8,
    marginBottom: 8,
    paddingVertical: 8,
  },

  checkbox: {
    width: 21,
    height: 21,
    borderWidth: 1.5,
    borderColor: "#94a3b8",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    marginTop: 1,
  },

  checkboxMarcado: {
    backgroundColor: "#0a3d91",
    borderColor: "#0a3d91",
  },

  termosTextoContainer: {
    flex: 1,
  },

  termosTexto: {
    fontSize: 12,
    lineHeight: 19,
    color: "#475569",
  },

  termosDestaque: {
    color: "#0a3d91",
    fontWeight: "700",
    textDecorationLine: "underline",
  },

  button: {
    width: "100%",
    minHeight: 52,
    backgroundColor: "#0a3d91",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    elevation: 2,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },

  separator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#e2e8f0",
  },

  separatorText: {
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: "600",
    marginHorizontal: 12,
  },

  googleButton: {
    width: "100%",
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dbe2ea",
    borderRadius: 12,
  },

  googleButtonDisabled: {
    opacity: 0.5,
  },

  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },

  googleText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
  },

  link: {
    marginTop: 22,
    textAlign: "center",
    color: "#0a3d91",
    fontSize: 14,
    fontWeight: "600",
  },

  footer: {
    marginTop: 20,
    color: "#94a3b8",
    fontSize: 12,
    textAlign: "center",
  },
});
