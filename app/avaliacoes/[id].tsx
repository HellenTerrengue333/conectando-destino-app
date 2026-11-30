import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { mensagemDeErro } from "../../services/api";
import {
  Avaliacao,
  excluirMinhaAvaliacao,
  listarAvaliacoesEstabelecimento,
  salvarMinhaAvaliacao,
} from "../../services/avaliacoes";
import {
  Estabelecimento,
  buscarEstabelecimento,
  formatarHorarios,
  obterImagemEstabelecimento,
} from "../../services/estabelecimentos";

export default function Detalhes() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [comercio, setComercio] = useState<Estabelecimento | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState("");
  const [temMinhaAvaliacao, setTemMinhaAvaliacao] = useState(false);

  const carregarDetalhes = useCallback(async () => {
    if (!id) return;
    try {
      setCarregando(true);
      setErro(null);

      const [est, listaAvaliacoes] = await Promise.all([
        buscarEstabelecimento(id),
        listarAvaliacoesEstabelecimento(id),
      ]);

      setComercio(est);
      setAvaliacoes(listaAvaliacoes);

      const minha = listaAvaliacoes.find((a) => a.minha);
      if (minha) {
        setTemMinhaAvaliacao(true);
        setNota(minha.nota);
        setComentario(minha.comentario ?? "");
      } else {
        setTemMinhaAvaliacao(false);
      }
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    carregarDetalhes();
  }, [carregarDetalhes]);

  const enviarAvaliacao = async () => {
    if (!id) return;
    if (nota < 1 || nota > 5) {
      Alert.alert("Atenção", "Selecione de 1 a 5 estrelas antes de enviar.");
      return;
    }

    try {
      setSalvando(true);
      await salvarMinhaAvaliacao(id, {
        nota,
        comentario: comentario.trim() || undefined,
      });
      await carregarDetalhes();
      Alert.alert("Sucesso", "Sua avaliação foi salva!");
    } catch (e) {
      Alert.alert("Erro", mensagemDeErro(e));
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = () => {
    if (!id) return;
    Alert.alert("Excluir avaliação", "Deseja remover sua avaliação?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            setSalvando(true);
            await excluirMinhaAvaliacao(id);
            setNota(0);
            setComentario("");
            setTemMinhaAvaliacao(false);
            await carregarDetalhes();
          } catch (e) {
            Alert.alert("Erro", mensagemDeErro(e));
          } finally {
            setSalvando(false);
          }
        },
      },
    ]);
  };

  if (carregando) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1e3a8a" />
      </View>
    );
  }

  if (erro || !comercio) {
    return (
      <View style={styles.center}>
        <Text style={styles.erroText}>
          {erro ?? "Estabelecimento não encontrado."}
        </Text>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => router.back()}>
          <Text style={styles.botaoVoltarText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.voltar}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{comercio.nomeEstabelecimento}</Text>

      <Image
        source={obterImagemEstabelecimento(comercio)}
        style={styles.image}
      />

      <View style={styles.infoBox}>
        <Text>
          <Text style={styles.bold}>Nota média:</Text> ⭐{" "}
          {Number(comercio.notaMedia ?? 0).toFixed(1)} / 5
          {comercio.totalAvaliacoes > 0
            ? ` (${comercio.totalAvaliacoes})`
            : ""}
        </Text>
        <Text>
          <Text style={styles.bold}>Local:</Text> {comercio.endereco}
        </Text>
        {!!comercio.telefone && (
          <Text>
            <Text style={styles.bold}>Telefone:</Text> {comercio.telefone}
          </Text>
        )}
        <Text>
          <Text style={styles.bold}>Horário:</Text>{" "}
          {formatarHorarios(comercio.horarios)}
        </Text>
      </View>

      <View style={styles.avaliacaoCard}>
        <Text style={styles.subtitulo}>
          {temMinhaAvaliacao ? "Sua avaliação" : "Deixe sua avaliação"}
        </Text>

        <View style={styles.estrelas}>
          {[1, 2, 3, 4, 5].map((n) => (
            <TouchableOpacity key={n} onPress={() => setNota(n)}>
              <Text style={n <= nota ? styles.starAtiva : styles.star}>★</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputBox}>
          <TextInput
            value={comentario}
            onChangeText={setComentario}
            placeholder="Escreva um comentário (opcional)..."
            maxLength={255}
            style={styles.input}
            multiline
          />
          <TouchableOpacity onPress={enviarAvaliacao} disabled={salvando}>
            {salvando ? (
              <ActivityIndicator size="small" color="#2563eb" />
            ) : (
              <Text style={styles.enviar}>➤</Text>
            )}
          </TouchableOpacity>
        </View>

        {temMinhaAvaliacao && (
          <TouchableOpacity
            style={styles.excluirBtn}
            onPress={confirmarExclusao}
            disabled={salvando}
          >
            <Ionicons name="trash-outline" size={16} color="#dc2626" />
            <Text style={styles.excluirText}>Excluir minha avaliação</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.subtituloLista}>
        Avaliações ({avaliacoes.length})
      </Text>

      {avaliacoes.length === 0 ? (
        <Text style={styles.semComentarios}>
          Ainda não há avaliações para este local.
        </Text>
      ) : (
        avaliacoes.map((a) => (
          <View key={a.uuid} style={styles.comentario}>
            <View style={styles.usuario}>
              <View style={styles.fotoPadrao}>
                <Ionicons name="person" size={16} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.nomeUsuario}>
                  {a.autor || "Usuário"}
                  {a.minha ? " (Você)" : ""}
                </Text>
                <Text style={styles.notaItem}>{"★".repeat(a.nota)}</Text>
              </View>
            </View>
            {!!a.comentario && <Text>{a.comentario}</Text>}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#e3f2fd" },
  voltar: { fontSize: 18, marginBottom: 10, color: "#1e3a8a", fontWeight: "600" },
  title: { fontSize: 20, fontWeight: "bold", textAlign: "center", marginBottom: 10 },
  image: { width: "100%", height: 200, borderRadius: 10 },
  infoBox: {
    marginTop: 10,
    gap: 5,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
  },
  bold: { fontWeight: "bold" },
  avaliacaoCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
  },
  subtitulo: { fontWeight: "bold", fontSize: 16, color: "#1e3a8a" },
  subtituloLista: {
    fontWeight: "bold",
    fontSize: 16,
    marginTop: 16,
    marginBottom: 4,
    color: "#1e3a8a",
  },
  estrelas: { flexDirection: "row", marginTop: 6, gap: 6 },
  star: { fontSize: 32, color: "#ccc" },
  starAtiva: { fontSize: 32, color: "#FFD700" },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    backgroundColor: "#f5f7fb",
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  input: { flex: 1, minHeight: 36 },
  enviar: { fontSize: 22, color: "#2563eb" },
  excluirBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    alignSelf: "flex-end",
  },
  excluirText: { color: "#dc2626", fontWeight: "600", fontSize: 13 },
  comentario: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  usuario: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  fotoPadrao: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#1e3a8a",
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  nomeUsuario: { fontWeight: "bold" },
  notaItem: { color: "#f59e0b", fontSize: 13 },
  semComentarios: { color: "#555", marginTop: 8 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  erroText: { color: "#dc2626", textAlign: "center", marginBottom: 12 },
  botaoVoltar: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  botaoVoltarText: { color: "#fff", fontWeight: "bold" },
});