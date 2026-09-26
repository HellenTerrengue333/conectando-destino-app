import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Lugar = {
  id: number;
  nome: string;
  categoria: string;
  foto: any;
  local: string;
  telefone: string;
  horario: string;
};

export default function Avaliacoes() {
  const router = useRouter();
  const [filtro, setFiltro] = useState<string>("");
  const [busca, setBusca] = useState("");

  const [avaliacoes, setAvaliacoes] = useState<{ [key: number]: number[] }>({});
  const [favoritos, setFavoritos] = useState<number[]>([]);

  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);
  const [nomePerfil, setNomePerfil] = useState<string>("");

  useFocusEffect(
    useCallback(() => {
      carregarPerfil();
      carregarExtras();
    }, [])
  );

  const carregarPerfil = async () => {
    const foto = await AsyncStorage.getItem("fotoPerfil");
    const nome = await AsyncStorage.getItem("nomePerfil");
    setFotoPerfil(foto);
    setNomePerfil(nome || "");
  };

  const carregarExtras = async () => {
    const fav = await AsyncStorage.getItem("favoritos");
    const av = await AsyncStorage.getItem("avaliacoes");
    if (fav) setFavoritos(JSON.parse(fav));
    if (av) setAvaliacoes(JSON.parse(av));
  };

  const salvarFavoritos = async (novos: number[]) => {
    setFavoritos(novos);
    await AsyncStorage.setItem("favoritos", JSON.stringify(novos));
  };

  const salvarAvaliacao = async (id: number, nota: number) => {
    const novas = { ...avaliacoes };
    if (!novas[id]) novas[id] = [];
    novas[id].push(nota);
    setAvaliacoes(novas);
    await AsyncStorage.setItem("avaliacoes", JSON.stringify(novas));
  };

  const toggleFavorito = (id: number) => {
    if (favoritos.includes(id)) {
      salvarFavoritos(favoritos.filter((f) => f !== id));
    } else {
      salvarFavoritos([...favoritos, id]);
    }
  };

  const media = (id: number) => {
    const notas = avaliacoes[id];
    if (!notas || notas.length === 0) return "0.0";
    const m = notas.reduce((a, b) => a + b, 0) / notas.length;
    return m.toFixed(1);
  };

  const lugares: Lugar[] = [
    {
      id: 1,
      nome: "Auto Posto Pororóca XIX",
      categoria: "posto",
      foto: require("../../assets/images/pororoca.png"),
      local: "Av. Mato Grosso, 163 - Centro",
      telefone: "(67) 3461-3625",
      horario: "05h às 20h ",
    },

  
    {
      id: 3,
      nome: "Farmácia Farma 1000",
      categoria: "farmacia",
      foto: require("../../assets/images/farma1000.png"),
      local: "Av. Weimar Gonçalves Torres - nº 193",
      telefone: "(67) 3461-9334",
      horario: "a verificar",
    },

    {
      id: 4,
      nome: "Farmácia Preço Popular",
      categoria: "farmacia",
      foto: require("../../assets/images/farmapp.png"),
      local: "Av. Weimar Gonçalves Torres - nº 348",
      telefone: "(67) 3461-2763",
      horario: "08h às 22h",
    },

    {
      id: 5,
      nome: "MERCEDIESEL OFICINA MECÂNICA MD",
      categoria: "manutencao",
      foto: require("../../assets/images/mercediesel.png"),
      local:
        "Rodovia BR 163, Km 126, Trevo das Araras Rua das Indústrias, 901, Parque Industrial",
      telefone: "(67) 3461-5874 / (67) 99999-2686",
      horario:
        "04h00 às 15h00 de segunda a sexta-feira e das 04h00 às 08h00 aos sábados",
    },

    {
      id: 6,
      nome: "Posto Morumbi",
      categoria: "posto",
      foto: require("../../assets/images/morumbi.png"),
      local: "Rod. BR-163 - km. 121,",
      telefone: "(67) 3461-2803",
      horario: "06h00 às 22h00",
    },

    {
      id: 7,
      nome: "Posto de Molas e Escapamentos Comboio",
      categoria: "manutencao",
      foto: require("../../assets/images/comboio.png"),
      local: "Avenida Campo Grande, 1043 - Centro",
      telefone: "(67) 3461-1506",
      horario: "07h00 às 17h30",
    },

    {
      id: 8,
      nome: "Supermercado C.Vale",
      categoria: "mercados",
      foto: require("../../assets/images/cvale.png"),
      local: " Rua Brasil, 990 - Centro",
      telefone: "(67) 3461-7477",
      horario: "07h00 às 20h00",
    },

    {
      id: 9,
      nome: "Supermercado Amigão",
      categoria: "mercados",
      foto: require("../../assets/images/amigao.png"),
      local: " Avenida Dourados, 1104, Centro",
      telefone: "0800 643 3565",
      horario: "07h00 às 20h00",
    },

    {
      id: 10,
      nome: "Auto Elétrica Pesadão Acessorios",
      categoria: "manutencao",
      foto: require("../../assets/images/pesadao.png"),
      local: "  Trevo das Araras-BR 163 KM 126 ",
      telefone: "(67) 3461-0066",
      horario: "07h30 às 18h00",
    },

    {
      id: 11,
      nome: "Borracharia Froteira 24h",
      categoria: "manutencao",
      foto: require("../../assets/images/Bfronteira.png"),
      local: "Av. Amélia Fukuda, 1467 - Portal Residence",
      telefone: "(67) 8449-7852",
      horario: "24 HORAS",
    },

    {
      id: 12,
      nome: "Guri Sorvetes",
      categoria: "sorveterias",
      foto: require("../../assets/images/guriSorvete.png"),
      local: "Av. Dourados, 308-centro",
      telefone: "(67) 99921-2721",
      horario: "14h às 22:30",
    },

    {
      id: 13,
      nome: "The Best Açai",
      categoria: "sorveterias",
      foto: require("../../assets/images/theBest.png"),
      local: "Av Campo Grande, 77-centro",
      telefone: "(67) 98118-2624",
      horario: "12:30 às 22:00",
    },

    {
      id: 14,
      nome: "Posto de Molas Naviraí",
      categoria: "manutencao",
      foto: require("../../assets/images/molasNavirai.png"),
      local: "Rodovia BR-163, Km 06",
      telefone: "(67) 99270-1444",
      horario: "07:00 às 17:00",
    },

    {
      id: 15,
      nome: "Hospital Municipal de Naviraí",
      categoria: "emergencias",
      foto: require("../../assets/images/santaCasa.png"),
      local: "Rua Pelotas, 133-Jardim Vale Encantado",
      telefone: "(67) 3924-4040",
      horario: "24:00 Horas",
    },

    {
      id: 16,
      nome: "Hospital Cassems Naviraí",
      categoria: "emergencias",
      foto: require("../../assets/images/hospitalCassems.png"),
      local: "Av. Dourados, 1425, Jardim União",
      telefone: "(67) 3461-2200",
      horario: "24:00 Horas",
    },

    {
      id: 17,
      nome: "Policia Rodoviária Federal",
      categoria: "emergencias",
      foto: require("../../assets/images/rodoviariaFederal.png"),
      local: "BR 163-Km 130,5",
      telefone: "( (67) 3320-3656",
      horario: "24:00 Horas",
    },

    {
      id: 18,
      nome: "Policia Federal",
      categoria: "emergencias",
      foto: require("../../assets/images/federal.png"),
      local: "Av. Mato Grosso, 1215-Área Industrial-Centro",
      telefone: " (67) 3409-2800",
      horario: "08:00-11:00, 13:30-17:00",
    },

    {
      id: 19,
      nome: "CCR Naviraí",
      categoria: "emergencias",
      foto: require("../../assets/images/CCR.png"),
      local: "BR-163/MS",
      telefone: "(67) 0800 648 0163",
      horario: "24 Horas",
    },

    {
      id: 20,
      nome: "12º Batalhão de Polícia Militar de Naviraí - MS",
      categoria: "emergencias",
      foto: require("../../assets/images/poliMilitar.png"),
      local: "Av. Fátima do Sul, 303-Centro",
      telefone: "190 / (67) 3461-2145",
      horario: "24 Horas",
    },

    {
      id: 21,
      nome: "Polícia Civil-1º Distrito Policial de Naviraí",
      categoria: "emergencias",
      foto: require("../../assets/images/poliCivil.png"),
      local: "Av. Amélia Fukuda, 525-Centro",
      telefone: "(67) 3461-1215",
      horario: "7h30 às 11h30 e das 13h30 às 17h30",
    },

    {
      id: 22,
      nome: "Polícia Civil-Delegacia Regional",
      categoria: "emergencias",
      foto: require("../../assets/images/regionalCivil.png"),
      local: "Av. Fátima do Sul, 255-Centro",
      telefone: "(67) 3461-2125",
      horario: "A verificar",
    },

    {
      id: 23,
      nome: "Polícia Civil-MS DAM",
      categoria: "emergencias",
      foto: require("../../assets/images/DAM.png"),
      local: "Rua Irineu Bonicontro, 74-Jardim Progresso",
      telefone: "(67) 3461-5182",
      horario: "07:00 às 11:00 das 13:00 às 17:00",
    },

    {
      id: 24,
      nome: "Drogaria FuzaFarma",
      categoria: "farmacia",
      foto: require("../../assets/images/fuzaFarma.png"),
      local: "Av. Amélia Fukuda, 359A-Centro",
      telefone: "(67) 99620-6539",
      horario: "08:30 às 23:00",
    },

    {
      id: 25,
      nome: "Corpo de Bombeiro",
      categoria: "emergencia",
      foto: require("../../assets/images/bombeiro.png"),
      local: "Av. Amambaí, 852- Centro",
      telefone: "193 / (67) 3461-3209",
      horario: "24 Horas",
    },

    {
      id: 26,
      nome: "SAMU",
      categoria: "emergencia",
      foto: require("../../assets/images/Samu.png"),
      local: "Av. Amambaí, 211- Centro",
      telefone: "192 / (67) 2222-2300",
      horario: "24 Horas",
    },

    {
      id: 27,
      nome: "Lava-Jato MD",
      categoria: "lavajato",
      foto: require("../../assets/images/lavajatoMD.png"),
      local: "Rua das Industrias, 901-Parque Industrial",
      telefone: "(67) 3461-5874",
      horario: "07:00 às 11:00 e das 13:00 às 18:00",
    },

    {
      id: 28,
      nome: "Churrascaria Gaúcha Naviraí",
      categoria: "restaurante",
      foto: require("../../assets/images/churrascariaGaucha.png"),
      local: "BR-163, KM 06",
      telefone: "(67) 98138-7665",
      horario: "06:00 às 22:00",
    },

    {
      id: 29,
      nome: "Hotel 2 Gaúchos",
      categoria: "hotel",
      foto: require("../../assets/images/hotel2Gauchos.png"),
      local: " R. Belirio Pereira de Souza, 28 - Centro",
      telefone: "(67) 3461-1302",
      horario: "24 Horas",
    },

    {
      id: 30,
      nome: "Padaria Brunella",
      categoria: "padaria",
      foto: require("../../assets/images/Brunella.png"),
      local: "R. Severino Gomes da Silva, 304-342 - Jardim Progresso",
      telefone: "(67) 3461-5134",
      horario: "06:00h às 20:30h ",
    },
  ];

  const filtrados = lugares.filter((l) => {
    const matchCategoria =
      filtro === "favoritos"
        ? favoritos.includes(l.id)
        : filtro
        ? l.categoria === filtro
        : true;

    const matchBusca =
      l.nome.toLowerCase().includes(busca.toLowerCase()) ||
      l.local.toLowerCase().includes(busca.toLowerCase());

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
              <Picker.Item label="Categoria" value="" />
              <Picker.Item label="Favoritos" value="favoritos" />
              <Picker.Item label="Restaurantes" value="restaurante" />
              <Picker.Item label="Farmácias" value="farmacia" />
              <Picker.Item label="Padarias" value="padaria" />
              <Picker.Item label="Postos" value="posto" />
              <Picker.Item label="Manutenção" value="manutencao" />
              <Picker.Item label="Lava-Jato" value="lavajato" />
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
            placeholder="Buscar..."
            value={busca}
            onChangeText={setBusca}
            style={styles.searchInput}
          />
        </View>

        <FlatList
          data={filtrados}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <TouchableOpacity
                onPress={() => router.push(`/avaliacoes/${item.id}` as any)}
              >
                <Image source={item.foto} style={styles.imagem} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.fav}
                onPress={() => toggleFavorito(item.id)}
              >
                <Ionicons
                  name={
                    favoritos.includes(item.id) ? "heart" : "heart-outline"
                  }
                  size={24}
                  color="red"
                />
              </TouchableOpacity>

              <View style={styles.info}>
                <Text style={styles.nome}>{item.nome}</Text>
                <Text style={styles.media}>⭐ {media(item.id)} / 5</Text>
                <Text>📍 {item.local}</Text>
                <Text>📞 {item.telefone}</Text>
                <Text>⏰ {item.horario}</Text>
              </View>

              <View style={styles.estrelas}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <TouchableOpacity
                    key={n}
                    activeOpacity={0.7}
                    onPress={() => salvarAvaliacao(item.id, n)}
                    style={styles.starBtn}
                  >
                    <Ionicons
                      name={
                        n <= Number(media(item.id)) ? "star" : "star-outline"
                      }
                      size={26}
                      color="#facc15"
                    />
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={styles.botao}
                onPress={() => router.push(`/avaliacoes/${item.id}` as any)}
              >
                <Text style={styles.botaoText}>Avaliar ⭐</Text>
              </TouchableOpacity>
            </View>
          )}
        />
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
  info: { padding: 10 },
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
  botaoText: { color: "#fff", fontWeight: "bold" },
});