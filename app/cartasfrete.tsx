
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { mensagemDeErro } from "../services/api";
import { criarCartaFrete } from "../services/cartaFreteService";

const STORAGE_IMAGENS_KEY = "cartas_imagens_locais";

function converterDataParaISO(dataBR: string): string | null {
  const partes = dataBR.split("/");
  if (partes.length !== 3) return null;

  const [diaStr, mesStr, anoStr] = partes;
  if (diaStr.length !== 2 || mesStr.length !== 2 || anoStr.length !== 4) {
    return null;
  }

  const dia = Number(diaStr);
  const mes = Number(mesStr);
  const ano = Number(anoStr);

  if (!dia || !mes || !ano || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return null;
  }

  const teste = new Date(ano, mes - 1, dia);
  if (
    teste.getFullYear() !== ano ||
    teste.getMonth() !== mes - 1 ||
    teste.getDate() !== dia
  ) {
    return null;
  }

  return `${anoStr}-${mesStr}-${diaStr}`;
}

function parseNumeroDecimal(texto: string): number | null {
  const limpo = texto.trim().replace(/\./g, "").replace(",", ".");
  if (!limpo) return null;
  const num = Number(limpo);
  if (Number.isNaN(num) || num < 0) return null;
  return Math.round(num * 100) / 100;
}

export default function CartasFrete() {
  const router = useRouter();

  const [imagem, setImagem] = useState<string | null>(null);
  const [numeroContrato, setNumeroContrato] = useState("");
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [produtoTransportado, setProdutoTransportado] = useState("");
  const [pesoCarga, setPesoCarga] = useState("");
  const [valorFormatado, setValorFormatado] = useState("");
  const [valorNumerico, setValorNumerico] = useState<number | null>(null);
  const [data, setData] = useState("");
  const [salvando, setSalvando] = useState(false);

  const exibirAlerta = (titulo: string, mensagem: string) => {
    if (Platform.OS === "web") {
      window.alert(`${titulo}\n\n${mensagem}`);
      return;
    }
    Alert.alert(titulo, mensagem);
  };

  async function selecionarImagem() {
    try {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (
        !permissao.granted &&
        permissao.accessPrivileges !== "limited"
      ) {
        Alert.alert(
          "Permissão necessária",
          "Permita o acesso às fotos para selecionar uma imagem."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
        selectionLimit: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        setImagem(result.assets[0].uri);
      }
    } catch {
      exibirAlerta(
        "Erro",
        "Não foi possível abrir a galeria de imagens."
      );
    }
  }

  function formatarData(text: string) {
    const cleaned = text.replace(/\D/g, "").slice(0, 8);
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
    if (!cleaned) {
      setValorFormatado("");
      setValorNumerico(null);
      return;
    }

    const number = Number(cleaned) / 100;
    setValorNumerico(number);

    const formatted = number.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    setValorFormatado(formatted);
  }

  async function salvarImagemLocal(uuid: string, uri: string) {
    try {
      const atual = await AsyncStorage.getItem(STORAGE_IMAGENS_KEY);
      const mapa = atual ? JSON.parse(atual) : {};
      mapa[uuid] = uri;
      await AsyncStorage.setItem(STORAGE_IMAGENS_KEY, JSON.stringify(mapa));
    } catch {
    }
  }

  async function salvar() {
    const contrato = numeroContrato.trim();
    const empresa = nomeEmpresa.trim();
    const produto = produtoTransportado.trim();
    const peso = parseNumeroDecimal(pesoCarga);
    const dataISO = converterDataParaISO(data);

    if (!contrato || !empresa || !produto) {
      exibirAlerta(
        "Campos obrigatórios",
        "Preencha número do contrato, transportadora/empresa e produto transportado."
      );
      return;
    }

    if (peso === null) {
      exibirAlerta("Peso inválido", "Informe um peso de carga válido (ex: 15000,50).");
      return;
    }

    if (valorNumerico === null) {
      exibirAlerta("Valor inválido", "Informe o valor do frete.");
      return;
    }

    if (!dataISO) {
      exibirAlerta("Data inválida", "Informe uma data válida no formato DD/MM/AAAA.");
      return;
    }

    setSalvando(true);
    try {
      const criada = await criarCartaFrete({
        numeroContrato: contrato,
        nomeEmpresa: empresa,
        produtoTransportado: produto,
        pesoCarga: peso,
        valorFrete: valorNumerico,
        dataEmissao: dataISO,
      });

      if (imagem && criada.uuid) {
        await salvarImagemLocal(criada.uuid, imagem);
      }

      setImagem(null);
      setNumeroContrato("");
      setNomeEmpresa("");
      setProdutoTransportado("");
      setPesoCarga("");
      setValorFormatado("");
      setValorNumerico(null);
      setData("");

      router.push("/ListaCartas");
    } catch (erro) {
      exibirAlerta("Erro ao salvar", mensagemDeErro(erro));
    } finally {
      setSalvando(false);
    }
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

      <View style={styles.wrapper}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Cadastro de Carta Frete</Text>

          <TouchableOpacity style={styles.imageBox} onPress={selecionarImagem}>
            {imagem ? (
              <Image source={{ uri: imagem }} style={styles.image} />
            ) : (
              <Text style={styles.imageText}>Selecionar imagem</Text>
            )}
          </TouchableOpacity>

          <TextInput
            placeholder="Número do contrato"
            placeholderTextColor="#808080"
            style={styles.input}
            value={numeroContrato}
            onChangeText={setNumeroContrato}
            maxLength={50}
            editable={!salvando}
          />

          <TextInput
            placeholder="Transportadora / Empresa"
            placeholderTextColor="#808080"
            style={styles.input}
            value={nomeEmpresa}
            onChangeText={setNomeEmpresa}
            maxLength={100}
            editable={!salvando}
          />

          <TextInput
            placeholder="Produto transportado"
            placeholderTextColor="#808080"
            style={styles.input}
            value={produtoTransportado}
            onChangeText={setProdutoTransportado}
            maxLength={100}
            editable={!salvando}
          />

          <TextInput
            placeholder="Peso da carga (kg)"
            placeholderTextColor="#808080"
            style={styles.input}
            value={pesoCarga}
            onChangeText={setPesoCarga}
            keyboardType="decimal-pad"
            editable={!salvando}
          />

          <TextInput
            placeholder="Valor do frete"
            placeholderTextColor="#808080"
            style={styles.input}
            value={valorFormatado}
            onChangeText={formatarValor}
            keyboardType="numeric"
            editable={!salvando}
          />

          <TextInput
            placeholder="Data de emissão (DD/MM/AAAA)"
            placeholderTextColor="#808080"
            style={styles.input}
            value={data}
            onChangeText={formatarData}
            keyboardType="numeric"
            maxLength={10}
            editable={!salvando}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={salvar}
            disabled={salvando}
          >
            <Text style={styles.buttonText}>
              {salvando ? "Salvando..." : "Salvar"}
            </Text>
          </TouchableOpacity>
        </ScrollView>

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
  wrapper: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    padding: 20,
    paddingBottom: 40,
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
