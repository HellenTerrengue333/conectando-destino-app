import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { mensagemDeErro } from "../services/api";
import {
  atualizarCartaFrete,
  CartaFreteResponse,
  deletarCartaFrete,
  listarCartasFrete,
} from "../services/cartaFreteService";

const STORAGE_IMAGENS_KEY = "cartas_imagens_locais";

function formatarDataBR(dataISO: string): string {
  if (!dataISO) return "";
  const [ano, mes, dia] = dataISO.split("-");
  if (!ano || !mes || !dia) return dataISO;
  return `${dia}/${mes}/${ano}`;
}

function formatarMoeda(valor: number): string {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarPeso(peso: number): string {
  return `${Number(peso ?? 0).toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} kg`;
}

export default function ListaCartas() {
  const [cartas, setCartas] = useState<CartaFreteResponse[]>([]);
  const [imagensLocais, setImagensLocais] = useState<Record<string, string>>(
    {}
  );
  const [carregando, setCarregando] = useState(true);
  const [processandoUuid, setProcessandoUuid] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [modalVisivel, setModalVisivel] = useState(false);
  const [uuidSelecionado, setUuidSelecionado] = useState<string | null>(null);
  const [imagemAberta, setImagemAberta] = useState<string | null>(null);

  const exibirAlerta = (titulo: string, mensagem: string) => {
    if (Platform.OS === "web") {
      window.alert(`${titulo}\n\n${mensagem}`);
      return;
    }
    Alert.alert(titulo, mensagem);
  };

  async function carregar() {
    setCarregando(true);
    try {
      const [lista, imgsRaw] = await Promise.all([
        listarCartasFrete(),
        AsyncStorage.getItem(STORAGE_IMAGENS_KEY),
      ]);

      setCartas(Array.isArray(lista) ? lista : []);
      setImagensLocais(imgsRaw ? JSON.parse(imgsRaw) : {});
    } catch (erro) {
      exibirAlerta("Erro ao carregar cartas", mensagemDeErro(erro));
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    React.useCallback(() => {
      carregar();
    }, [])
  );

  function confirmarExclusao(uuid: string) {
    setUuidSelecionado(uuid);
    setModalVisivel(true);
  }

  async function excluirConfirmado() {
    if (!uuidSelecionado) return;

    const uuidParaExcluir = uuidSelecionado;
    setModalVisivel(false);
    setUuidSelecionado(null);
    setProcessandoUuid(uuidParaExcluir);

    try {
      await deletarCartaFrete(uuidParaExcluir);
      setCartas((atual) =>
        atual.filter((item) => item.uuid !== uuidParaExcluir)
      );

      if (imagensLocais[uuidParaExcluir]) {
        const novoMapa = { ...imagensLocais };
        delete novoMapa[uuidParaExcluir];
        setImagensLocais(novoMapa);
        await AsyncStorage.setItem(
          STORAGE_IMAGENS_KEY,
          JSON.stringify(novoMapa)
        );
      }
    } catch (erro) {
      exibirAlerta("Erro ao excluir", mensagemDeErro(erro));
    } finally {
      setProcessandoUuid(null);
    }
  }

  function cancelar() {
    setModalVisivel(false);
    setUuidSelecionado(null);
  }

  async function alternarStatus(carta: CartaFreteResponse) {
    const proximoStatus =
      carta.statusPagamento === "Pago" ? "Pendente" : "Pago";

    setProcessandoUuid(carta.uuid);
    try {
      const atualizada = await atualizarCartaFrete(carta.uuid, {
        numeroContrato: carta.numeroContrato,
        nomeEmpresa: carta.nomeEmpresa,
        produtoTransportado: carta.produtoTransportado,
        pesoCarga: carta.pesoCarga,
        valorFrete: carta.valorFrete,
        dataEmissao: carta.dataEmissao,
        statusPagamento: proximoStatus,
      });

      setCartas((atual) =>
        atual.map((item) => (item.uuid === carta.uuid ? atualizada : item))
      );
    } catch (erro) {
      exibirAlerta("Erro ao atualizar status", mensagemDeErro(erro));
    } finally {
      setProcessandoUuid(null);
    }
  }

  const termo = busca.toLowerCase();
  const filtradas = cartas.filter(
    (c) =>
      (c.nomeEmpresa || "").toLowerCase().includes(termo) ||
      (c.numeroContrato || "").toLowerCase().includes(termo) ||
      (c.produtoTransportado || "").toLowerCase().includes(termo)
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Text style={styles.icon}>🔍</Text>
        <TextInput
          placeholder="Buscar por empresa, contrato ou produto"
          style={styles.input}
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      {carregando ? (
        <ActivityIndicator
          size="large"
          color="#2563eb"
          style={{ marginTop: 30 }}
        />
      ) : (
        <FlatList
          data={filtradas}
          keyExtractor={(item) => item.uuid}
          renderItem={({ item }) => {
            const imagemUri = item.urlArquivo || imagensLocais[item.uuid] || null;
            const pago = item.statusPagamento === "Pago";
            const ocupado = processandoUuid === item.uuid;

            return (
              <View style={[styles.card, pago && styles.concluido]}>
                {imagemUri ? (
                  <TouchableOpacity onPress={() => setImagemAberta(imagemUri)}>
                    <Image source={{ uri: imagemUri }} style={styles.image} />
                  </TouchableOpacity>
                ) : null}

                <Text style={styles.text}>Contrato: {item.numeroContrato}</Text>
                <Text style={styles.text}>Empresa: {item.nomeEmpresa}</Text>
                <Text style={styles.text}>
                  Produto: {item.produtoTransportado}
                </Text>
                <Text style={styles.text}>
                  Peso: {formatarPeso(item.pesoCarga)}
                </Text>
                <Text style={styles.text}>
                  Valor: {formatarMoeda(item.valorFrete)}
                </Text>
                <Text style={styles.text}>
                  Data: {formatarDataBR(item.dataEmissao)}
                </Text>

                <Text style={styles.status}>
                  Pagamento: {item.statusPagamento || "Pendente"}
                </Text>

                <TouchableOpacity
                  style={styles.statusBtn}
                  onPress={() => alternarStatus(item)}
                  disabled={ocupado}
                >
                  <Text style={styles.btnText}>
                    {ocupado ? "Atualizando..." : "Trocar Status"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.delete}
                  onPress={() => confirmarExclusao(item.uuid)}
                  disabled={ocupado}
                >
                  <Text style={styles.deleteText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>Nenhuma carta encontrada</Text>
          }
        />
      )}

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