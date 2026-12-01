
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { mensagemDeErro } from "../services/api";
import {
  atualizarMeuPerfil,
  buscarMeuPerfil,
  MotoristaResponse,
} from "../services/motoristaService";

export default function Perfil() {
  const { sessao, sair } = useAuth();

  const [perfil, setPerfil] = useState<MotoristaResponse | null>(null);
  const [nome, setNome] = useState("");
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const exibirAlerta = (titulo: string, mensagem: string) => {
    if (Platform.OS === "web") {
      window.alert(`${titulo}\n\n${mensagem}`);
      return;
    }
    Alert.alert(titulo, mensagem);
  };

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const imgLocal = await AsyncStorage.getItem("fotoPerfil");
        if (imgLocal) {
          setTempImage(imgLocal);
        }

        const dados = await buscarMeuPerfil();
        setPerfil(dados);
        setNome(dados.nomeCompleto ?? "");

        if (!imgLocal && dados.fotoPerfil) {
          setTempImage(dados.fotoPerfil);
        }
      } catch (erro) {
        if (sessao?.nomeCompleto) {
          setNome(sessao.nomeCompleto);
        }
        exibirAlerta("Erro ao carregar perfil", mensagemDeErro(erro));
      } finally {
        setCarregando(false);
      }
    };

    carregarDados();
  }, [sessao?.nomeCompleto]);

  const pickImage = async () => {
    try {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        exibirAlerta(
          "Permissão necessária",
          "É necessário permitir o acesso à galeria para selecionar uma foto de perfil."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1,
        allowsEditing: true,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        setTempImage(uri);
      }
    } catch (erro) {
      exibirAlerta(
        "Erro",
        "Não foi possível acessar a galeria de imagens."
      );
    }
  };

  const salvar = async () => {
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) {
      exibirAlerta("Atenção", "Digite seu nome antes de salvar.");
      return;
    }

    setSalvando(true);
    try {
      const atualizado = await atualizarMeuPerfil({
        nomeCompleto: nomeLimpo,
        dataNascimento: perfil?.dataNascimento ?? null,
        cpf: perfil?.cpf ?? null,
        telefone: perfil?.telefone ?? null,
      });

      setPerfil(atualizado);
      setNome(atualizado.nomeCompleto ?? nomeLimpo);

      if (tempImage) {
        await AsyncStorage.setItem("fotoPerfil", tempImage);
      }

      exibirAlerta("Salvo", "Seus dados de perfil foram atualizados.");
    } catch (erro) {
      exibirAlerta("Erro ao salvar", mensagemDeErro(erro));
    } finally {
      setSalvando(false);
    }
  };

  const confirmarLogout = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Tem certeza que deseja sair da sua conta?")) {
        sair();
      }
      return;
    }

    Alert.alert("Sair da conta", "Tem certeza que deseja sair?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: sair },
    ]);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.foto} onPress={pickImage}>
        {tempImage ? (
          <Image source={{ uri: tempImage }} style={styles.img} />
        ) : (
          <Text style={styles.text}>Selecionar Foto</Text>
        )}
      </TouchableOpacity>

      <View style={styles.inputContainer}>
        <Text style={styles.icon}>✏️</Text>
        <TextInput
          placeholder={carregando ? "Carregando..." : "Digite seu nome"}
          value={nome}
          onChangeText={setNome}
          editable={!carregando && !salvando}
          style={styles.input}
        />
      </View>

      <TouchableOpacity
        style={styles.botao}
        onPress={salvar}
        disabled={carregando || salvando}
      >
        <Text style={styles.botaoText}>
          {salvando ? "Salvando..." : "Salvar"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.botao, styles.botaoSair]}
        onPress={confirmarLogout}
      >
        <Text style={styles.botaoText}>Sair da conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eef2ff",
  },
  foto: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 20,
  },
  img: {
    width: "100%",
    height: "100%",
  },
  text: {
    color: "#fff",
    fontWeight: "bold",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    width: "80%",
    marginBottom: 15,
  },
  icon: {
    marginRight: 5,
  },
  input: {
    flex: 1,
    padding: 12,
  },
  botao: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  botaoSair: {
    backgroundColor: "#dc2626",
    marginTop: 12,
  },
  botaoText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
