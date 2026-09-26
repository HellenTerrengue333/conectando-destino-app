import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Perfil() {
  const [image, setImage] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [tempImage, setTempImage] = useState<string | null>(null);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    const img = await AsyncStorage.getItem("fotoPerfil");
    const nomeSalvo = await AsyncStorage.getItem("nomePerfil");

    if (img) {
      setImage(img);
      setTempImage(img);
    }
    if (nomeSalvo) setNome(nomeSalvo);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: true,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setTempImage(uri);
    }
  };

  const salvar = async () => {
    if (tempImage) {
      await AsyncStorage.setItem("fotoPerfil", tempImage);
      setImage(tempImage);
    }
    await AsyncStorage.setItem("nomePerfil", nome);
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
          placeholder="Digite seu nome"
          value={nome}
          onChangeText={setNome}
          style={styles.input}
        />
      </View>

      <TouchableOpacity style={styles.botao} onPress={salvar}>
        <Text style={styles.botaoText}>Salvar</Text>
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
  botaoText: {
    color: "#fff",
    fontWeight: "bold",
  },
});