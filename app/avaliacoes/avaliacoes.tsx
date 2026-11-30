import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { mensagemDeErro } from "../../services/api";
import { salvarMinhaAvaliacao } from "../../services/avaliacoes";
import {
  Estabelecimento,
  formatarHorarios,
  listarEstabelecimentos,
  obterImagemEstabelecimento,
} from "../../services/estabelecimentos";
import {
  adicionarFavorito,
  listarUuidsFavoritos,
  removerFavorito,
} from "../../services/favoritos";

export default function Avaliacoes() {
  const router = useRouter();
  const [filtro, setFiltro] = useState<string>("");
  const [busca, setBusca] = useState("");

  const [estabelecimentos, setEstabelecimentos] = useState<Estabelecimento[]>([]);
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);

  const carregarDados = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCarregando(true);
      setErro(null);

      const [lista, favs, foto] = await Promise.all([
        listarEstabelecimentos(),
        listarUuidsFavoritos(),
        AsyncStorage.getItem("fotoPerfil"),
      ]);

      setEstabelecimentos(lista);
      setFavoritos(favs);
      setFotoPerfil(foto);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarDados(estabelecimentos.length > 0);
    }, [carregarDados, estabelecimentos.length])
  );

  const onRefresh = () => {
    setAtualizando(true);
    carregarDados(true);
  };

  const categoriasDisponiveis = useMemo(() => {
    const unicas = new Set(
      estabelecimentos.map((e) => e.categoria).filter(Boolean)
    );
    return Array.from(unicas).sort((a, b) => a.localeCompare(b));
  }, [estabelecimentos]);

  const toggleFavorito = async (uuid: string) => {
    const jaFavorito = favoritos.includes(uuid);
    const anteriores = favoritos;

    setFavoritos(
      jaFavorito ? favoritos.filter((f) => f !== uuid) : [...favoritos, uuid]
    );

    try {
      if (jaFavorito) {
        await removerFavorito(uuid);
      } else {
        await adicionarFavorito(uuid);
      }
    } catch (e) {
      setFavoritos(anteriores);
      Alert.alert("Erro", mensagemDeErro(e));
    }
  };

  const avaliarRapido = async (uuid: string, nota: number) => {
    try {
      await salvarMinhaAvaliacao(uuid, { nota });
      carregarDados(true);
    } catch (e) {
      Alert.alert("Erro ao avaliar", mensagemDeErro(e));
    }
  };

  const filtrados = estabelecimentos.filter((item) => {
    const matchCategoria =
      filtro === "favoritos"
        ? favoritos.includes(item.uuid)
        : filtro
        ? item.categoria === filtro
        : true;

    const termo = busca.toLowerCase().trim();
    const matchBusca =
      !termo ||
      item.nomeEstabelecimento.toLowerCase().includes(termo) ||
      (item.endereco ?? "").toLowerCase().includes(termo);

    return matchCategoria && matchBusca;
  });

  return (
    <>
      <Stack.Screen
        options={{
          title: "Avaliações",
          headerStyle: { backgroundColor: "#1e3a8a" },
          headerTintColor: "#fff",
        }}
      />

      <View style={styles.container}>
        <View style={styles.topo}>
          <View style={styles.filtroBox}>
            <Picker
              selectedValue={filtro}
              onValueChange={(itemValue: string) => setFiltro(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Todas as categorias" value="" />
              <Picker.Item label="Favoritos" value="favoritos" />
              {categoriasDisponiveis.map((cat) => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>

          <TouchableOpacity onPress={() => router.push("/perfil")}>
            <Image
              source={
                fotoPerfil
                  ? { uri: fotoPerfil }
                  : require("../../assets/images/perfil.png")
              }
              style={styles.perfil}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#555" />
          <TextInput
            placeholder="Buscar por nome ou endereço..."
            value={busca}
            onChangeText={setBusca}
            style={styles.searchInput}
          />
        </View>

        {carregando ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#1e3a8a" />
          </View>
        ) : erro ? (
          <View style={styles.center}>
            <Text style={styles.erroText}>{erro}</Text>
            <TouchableOpacity
              style={styles.botaoRetry}
              onPress={() => carregarDados()}
            >
              <Text style={styles.botaoText}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filtrados}
            keyExtractor={(item) => item.uuid}
            refreshControl={
              <RefreshControl refreshing={atualizando} onRefresh={onRefresh} />
            }
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={styles.vazioText}>
                  Nenhum estabelecimento encontrado.
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const mediaNum = Number(item.notaMedia ?? 0);
              const mediaTexto = mediaNum.toFixed(1);
              const ehFav = favoritos.includes(item.uuid);

              return (
                <View style={styles.card}>
                  <TouchableOpacity
                    onPress={() =>
                      router.push(`/avaliacoes/${item.uuid}` as any)
                    }
                  >
                    <Image
                      source={obterImagemEstabelecimento(item)}
                      style={styles.imagem}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.fav}
                    onPress={() => toggleFavorito(item.uuid)}
                  >
                    <Ionicons
                      name={ehFav ? "heart" : "heart-outline"}
                      size={24}
                      color="red"
                    />
                  </TouchableOpacity>

                  <View style={styles.info}>
                    <Text style={styles.nome}>{item.nomeEstabelecimento}</Text>
                    <Text style={styles.media}>
                      ⭐ {mediaTexto} / 5
                      {item.totalAvaliacoes > 0
                        ? ` (${item.totalAvaliacoes})`
                        : ""}
                    </Text>
                    <Text>📍 {item.endereco}</Text>
                    {!!item.telefone && <Text>📞 {item.telefone}</Text>}
                    <Text>⏰ {formatarHorarios(item.horarios)}</Text>
                  </View>

                  <View style={styles.estrelas}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <TouchableOpacity
                        key={n}
                        activeOpacity={0.7}
                        onPress={() => avaliarRapido(item.uuid, n)}
                        style={styles.starBtn}
                      >
                        <Ionicons
                          name={n <= Math.round(mediaNum) ? "star" : "star-outline"}
                          size={26}
                          color="#facc15"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={styles.botao}
                    onPress={() =>
                      router.push(`/avaliacoes/${item.uuid}` as any)
                    }
                  >
                    <Text style={styles.botaoText}>Ver detalhes / Avaliar ⭐</Text>
                  </TouchableOpacity>
                </View>
              );
            }}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f7fb", padding: 15 },
  topo: { flexDirection: "row", marginBottom: 10 },
  filtroBox: { flex: 1, backgroundColor: "#fff", borderRadius: 10 },
  picker: { height: 50 },
  perfil: { width: 45, height: 45, borderRadius: 25, marginLeft: 10 },
  searchBox: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 10,
    alignItems: "center",
  },
  searchInput: { flex: 1, padding: 10 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 15,
    marginBottom: 15,
    overflow: "hidden",
    elevation: 4,
  },
  imagem: { width: "100%", height: 150 },
  fav: { position: "absolute", top: 10, right: 10, zIndex: 10 },
  info: { padding: 10, gap: 2 },
  nome: { fontWeight: "bold", fontSize: 16 },
  media: { color: "#1e3a8a", fontWeight: "bold", marginBottom: 5 },
  estrelas: { flexDirection: "row", justifyContent: "center", padding: 10 },
  starBtn: { padding: 5 },
  botao: {
    backgroundColor: "#2563eb",
    margin: 10,
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  botaoRetry: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  botaoText: { color: "#fff", fontWeight: "bold" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  erroText: { color: "#dc2626", textAlign: "center", fontSize: 15 },
  vazioText: { color: "#555", fontSize: 15, textAlign: "center" },
});