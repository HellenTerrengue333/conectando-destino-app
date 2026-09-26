import { FontAwesome5 } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import { Stack, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import { Alert, Animated, Easing, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

WebBrowser.maybeCompleteAuthSession();

export default function Register() {
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const translateX = useRef(new Animated.Value(0)).current;

  const redirectUri = "https://auth.expo.io/@ryana/conectandodestinoapp";

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: "1022953246062-lgavslvlkq7m4u65p01b03t73rrmg8hv.apps.googleusercontent.com",
    webClientId: "1022953246062-lgavslvlkq7m4u65p01b03t73rrmg8hv.apps.googleusercontent.com",
    redirectUri
  });

  useEffect(() => {
    const animar = () => {
      translateX.setValue(-300);
      Animated.timing(translateX, {
        toValue: 400,
        duration: 5000,
        easing: Easing.linear,
        useNativeDriver: true
      }).start(() => animar());
    };
    animar();
  }, []);

  useEffect(() => {
    if (response?.type === "success") {
      router.replace("/home");
    }
  }, [response]);

  const validarSenha = (senha: string) => {
    const regex = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{1,10}$/;
    return regex.test(senha);
  };

  const handleRegister = () => {
    if (!nome || !email || !senha || !confirmarSenha) {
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

    Alert.alert("Sucesso", "Conta criada!");
    router.replace("/login");
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        <Image source={require("../../assets/images/logoproj.png")} style={styles.logo} />

        <View style={styles.estradaContainer}>
          
            <View style={styles.faixa} />
          </View>

          <Animated.View style={[styles.caminhaoRow, { transform: [{ translateX }] }]}>
            <FontAwesome5 name="truck" size={26} color="#60a5fa" style={{ marginRight: 40 }} />
            <FontAwesome5 name="truck" size={26} color="#60a5fa" style={{ marginRight: 40 }} />
            <FontAwesome5 name="truck" size={26} color="#60a5fa" style={{ marginRight: 40 }} />
            <FontAwesome5 name="truck" size={26} color="#60a5fa" style={{ marginRight: 40 }} />
            <FontAwesome5 name="truck" size={26} color="#60a5fa" />
          </Animated.View>
        </View>

        <Text style={styles.title}>Criar Conta</Text>

        <TextInput style={styles.input} placeholder="Nome Completo" value={nome} onChangeText={setNome} />
        <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} />

        <TextInput style={styles.input} placeholder="Senha" value={senha} onChangeText={setSenha} secureTextEntry />
        <Text style={styles.infoSenha}>
          Máx. 10 caracteres, 1 letra maiúscula e 1 caractere especial
        </Text>

        <TextInput style={styles.input} placeholder="Confirmar Senha" value={confirmarSenha} onChangeText={setConfirmarSenha} secureTextEntry />

        <TouchableOpacity style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>Cadastrar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.googleButton} onPress={() => promptAsync()}>
          <Image source={{ uri: "https://developers.google.com/identity/images/g-logo.png" }} style={styles.googleIcon} />
          <Text style={styles.googleText}>Entrar com Google</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace("/login")}>
          <Text style={styles.link}>Já tem uma conta? Entrar</Text>
        </TouchableOpacity>
    
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff"
  },
  logo: {
    width: 180,
    height: 180,
    alignSelf: "center",
    marginBottom: 10
  },
  estradaContainer: {
    height: 60,
    justifyContent: "center",
    marginBottom: 10
  },
  estrada: {
    height: 20,
    backgroundColor: "#333",
    borderRadius: 10,
    justifyContent: "center",
    overflow: "hidden"
  },
  faixa: {
    height: 4,
    backgroundColor: "#fff",
    width: "100%"
  },
  caminhaoRow: {
    position: "absolute",
    flexDirection: "row",
    top: 5
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 5
  },
  infoSenha: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 10
  },
  button: {
    backgroundColor: "#1e3a8a",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold"
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 10,
    marginTop: 10
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10
  },
  googleText: {
    color: "#000",
    fontWeight: "600"
  },
  link: {
    marginTop: 15,
    textAlign: "center",
    color: "#1e3a8a"
  }
});