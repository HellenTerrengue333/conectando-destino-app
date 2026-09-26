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
import { useRouter, Stack } from "expo-router";

export default function CartasFrete() {
  const router = useRouter();

  const [imagem, setImagem] = useState<string | null>(null);
  const [destino, setDestino] = useState("");
  const [data, setData] = useState("");
  const [valor, setValor] = useState("");
  const [transportadora, setTransportadora] = useState("");

  async function selecionarImagem() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImagem(result.assets[0].uri);
    }
  }

  function formatarData(text: string) {
    const cleaned = text.replace(/\D/g, "");
    let formatted = cleaned;

    if (cleaned.length > 2) {
      formatted = cleaned.slice(0, 2) + "/" + cleaned.slice(2);
    }
    if (cleaned.length > 4) {
      formatted =
        cleaned.slice(0, 2) +
        "/" +
        cleaned.slice(2, 4) +
        "/" +
        cleaned.slice(4, 8);
    }

    setData(formatted);
  }

  function formatarValor(text: string) {
    const cleaned = text.replace(/\D/g, "");
    const number = Number(cleaned) / 100;

    const formatted = number.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    setValor(formatted);
  }

  async function salvar() {
    if (!destino || !data || !valor || !transportadora) return;

    const novaCarta = {
      id: Date.now(),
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

    router.push("/ListaCartas");
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Cartas Frete",
          headerStyle: { backgroundColor: "#1e3a8a" },
          headerTintColor: "#fff",
        }}
      />

      <View style={styles.container}>
        <Text style={styles.title}>Cadastro de Carta Frete</Text>

        <TouchableOpacity style={styles.imageBox} onPress={selecionarImagem}>
          {imagem ? (
            <Image source={{ uri: imagem }} style={styles.image} />
          ) : (
            <Text style={styles.imageText}>Selecionar imagem</Text>
          )}
        </TouchableOpacity>

        <TextInput
          placeholder="Destino"
          style={styles.input}
          value={destino}
          onChangeText={setDestino}
        />

        <TextInput
          placeholder="Data (DD/MM/AAAA)"
          style={styles.input}
          value={data}
          onChangeText={formatarData}
          keyboardType="numeric"
          maxLength={10}
        />

        <TextInput
          placeholder="Valor"
          style={styles.input}
          value={valor}
          onChangeText={formatarValor}
          keyboardType="numeric"
        />

        <TextInput
          placeholder="Transportadora"
          style={styles.input}
          value={transportadora}
          onChangeText={setTransportadora}
        />

        <TouchableOpacity style={styles.button} onPress={salvar}>
          <Text style={styles.buttonText}>Salvar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.listButton}
          onPress={() => router.push("/ListaCartas")}
        >
          <Text style={styles.listButtonText}>📋</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    marginBottom: 20,
    fontWeight: "bold",
  },
  input: {
    backgroundColor: "#f1f1f1",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  imageBox: {
    height: 150,
    backgroundColor: "#f1f1f1",
    borderRadius: 10,
    marginBottom: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  imageText: {
    color: "#555",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  listButton: {
    position: "absolute",
    top: 20,
    right: 20,
    backgroundColor: "#2563eb",
    padding: 10,
    borderRadius: 50,
  },
  listButtonText: {
    color: "#fff",
    fontSize: 18,
  },
});