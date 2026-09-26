import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";

export default function CartasFreteUpload() {
  const navigation = useNavigation();

  const [imagem, setImagem] = useState<string | null>(null);
  const [destino, setDestino] = useState("");
  const [data, setData] = useState("");
  const [valor, setValor] = useState("");
  const [transportadora, setTransportadora] = useState("");

  async function selecionarImagem() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      setImagem(result.assets[0].uri);
    }
  }

  async function salvar() {
    if (!imagem || !destino || !data || !valor || !transportadora) {
      alert("Preencha todos os campos!");
      return;
    }

    const novaCarta = {
      imagem,
      destino,
      data,
      valor,
      transportadora,
    };

    const dados = await AsyncStorage.getItem("cartas");
    const cartas = dados ? JSON.parse(dados) : [];

    cartas.push(novaCarta);

    await AsyncStorage.setItem("cartas", JSON.stringify(cartas));

    setImagem(null);
    setDestino("");
    setData("");
    setValor("");
    setTransportadora("");

    navigation.navigate("ListaCartas" as never);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cadastro de Carta Frete</Text>

      <TouchableOpacity style={styles.imageBox} onPress={selecionarImagem}>
        {imagem ? (
          <Image source={{ uri: imagem }} style={styles.image} />
        ) : (
          <Text style={styles.imageText}>Selecionar Imagem</Text>
        )}
      </TouchableOpacity>

      <TextInput placeholder="Destino" style={styles.input} value={destino} onChangeText={setDestino} />
      <TextInput placeholder="Data" style={styles.input} value={data} onChangeText={setData} />
      <TextInput placeholder="Valor (R$)" style={styles.input} value={valor} onChangeText={setValor} keyboardType="numeric" />
      <TextInput placeholder="Transportadora" style={styles.input} value={transportadora} onChangeText={setTransportadora} />

      <TouchableOpacity style={styles.button} onPress={salvar}>
        <Text style={styles.buttonText}>Salvar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#000",
    padding: 20,
    borderRadius: 12,
  },
  title: {
    color: "#fff",
    fontSize: 20,
    textAlign: "center",
    marginBottom: 20,
  },
  imageBox: {
    backgroundColor: "#222",
    height: 150,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  imageText: {
    color: "#aaa",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  input: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  button: {
    backgroundColor: "#16a34a",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});