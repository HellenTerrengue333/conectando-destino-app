import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";

type Carta = {
  id: number;
  imagem: string | null;
  destino: string;
  data: string;
  valor: string;
  transportadora: string;
  status: string;
};

export default function ListaCartas() {
  const [cartas, setCartas] = useState<Carta[]>([]);
  const [busca, setBusca] = useState("");
  const [modalVisivel, setModalVisivel] = useState(false);
  const [idSelecionado, setIdSelecionado] = useState<number | null>(null);
  const [imagemAberta, setImagemAberta] = useState<string | null>(null);

  async function carregar() {
    try {
      const dados = await AsyncStorage.getItem("cartas");

      if (!dados) {
        setCartas([]);
        return;
      }

      const lista = JSON.parse(dados);

      if (!Array.isArray(lista)) {
        setCartas([]);
        return;
      }

      const listaCorrigida = lista.map((c) => ({
        id: c.id || Date.now(),
        imagem: c.imagem || null,
        destino: c.destino || "",
        data: c.data || "",
        valor: c.valor || "",
        transportadora: c.transportadora || "",
        status: c.status || "ativo",
      }));

      setCartas(listaCorrigida);
    } catch {
      setCartas([]);
    }
  }

  useFocusEffect(
    React.useCallback(() => {
      carregar();
    }, [])
  );

  function confirmarExclusao(id: number) {
    setIdSelecionado(id);
    setModalVisivel(true);
  }

  async function excluirConfirmado() {
    if (idSelecionado === null) return;

    const novaLista = cartas.filter((item) => item.id !== idSelecionado);
    setCartas(novaLista);
    await AsyncStorage.setItem("cartas", JSON.stringify(novaLista));

    setModalVisivel(false);
    setIdSelecionado(null);
  }

  function cancelar() {
    setModalVisivel(false);
    setIdSelecionado(null);
  }

  async function alternarStatus(id: number) {
    const novaLista = cartas.map((item) =>
      item.id === id
        ? {
            ...item,
            status: item.status === "ativo" ? "concluido" : "ativo",
          }
        : item
    );

    setCartas(novaLista);
    await AsyncStorage.setItem("cartas", JSON.stringify(novaLista));
  }

  const filtradas = cartas.filter(
    (c) =>
      (c.destino || "").toLowerCase().includes(busca.toLowerCase()) ||
      (c.transportadora || "").toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Text style={styles.icon}>🔍</Text>
        <TextInput
          placeholder="Buscar por destino ou transportadora"
          style={styles.input}
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      <FlatList
        data={filtradas}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              item.status === "concluido" && styles.concluido,
            ]}
          >
            {item.imagem ? (
              <TouchableOpacity onPress={() => setImagemAberta(item.imagem)}>
                <Image source={{ uri: item.imagem }} style={styles.image} />
              </TouchableOpacity>
            ) : null}

            <Text style={styles.text}>Destino: {item.destino}</Text>
            <Text style={styles.text}>Data: {item.data}</Text>
            <Text style={styles.text}>Valor: {item.valor}</Text>
            <Text style={styles.text}>
              Transportadora: {item.transportadora}
            </Text>

            <Text style={styles.status}>
              Status: {item.status === "ativo" ? "Ativo" : "Concluído"}
            </Text>

            <TouchableOpacity
              style={styles.statusBtn}
              onPress={() => alternarStatus(item.id)}
            >
              <Text style={styles.btnText}>Trocar Status</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.delete}
              onPress={() => confirmarExclusao(item.id)}
            >
              <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhuma carta encontrada</Text>
        }
      />

      <Modal visible={modalVisivel} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalText}>
              Tem certeza que deseja excluir permanentemente?
            </Text>

            <View style={styles.botoes}>
              <TouchableOpacity style={styles.sim} onPress={excluirConfirmado}>
                <Text style={styles.btnText}>Sim</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.nao} onPress={cancelar}>
                <Text style={styles.btnText}>Não</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!imagemAberta} transparent>
        <View style={styles.overlay}>
          <TouchableOpacity
            style={styles.overlay}
            onPress={() => setImagemAberta(null)}
          >
            {imagemAberta && (
              <Image source={{ uri: imagemAberta }} style={styles.fullImage} />
            )}
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 15 },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f1f1",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 10,
  },

  icon: {
    fontSize: 18,
    marginRight: 8,
  },

  input: {
    flex: 1,
    padding: 12,
  },

  card: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },

  concluido: {
    backgroundColor: "#d1fae5",
  },

  image: {
    width: "100%",
    height: 150,
    borderRadius: 10,
    marginBottom: 10,
  },

  text: { marginBottom: 5, color: "#111" },

  status: {
    marginTop: 5,
    fontWeight: "bold",
  },

  statusBtn: {
    backgroundColor: "#2563eb",
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center",
  },

  delete: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#dc2626",
    padding: 8,
    borderRadius: 8,
  },

  deleteText: { color: "#fff" },

  empty: { textAlign: "center", marginTop: 20, color: "#555" },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },

  modal: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
  },

  modalText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },

  botoes: { flexDirection: "row", gap: 10 },

  sim: {
    backgroundColor: "#dc2626",
    padding: 10,
    borderRadius: 8,
  },

  nao: {
    backgroundColor: "#2563eb",
    padding: 10,
    borderRadius: 8,
  },

  btnText: { color: "#fff", fontWeight: "bold" },

  fullImage: {
    width: 300,
    height: 300,
    borderRadius: 10,
  },
});