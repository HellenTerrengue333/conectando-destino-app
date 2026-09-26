import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Lugar = {
  id: number;
  nome: string;
  categoria: string;
  foto: any;
  local: string;
  telefone: string;
  horario: string;
};

type Comentario = {
  texto: string;
  nome: string;
  foto: string | null;
};

const lugares: Lugar[] = [
  { id: 1,
    nome: "Auto Posto Pororóca XIX",
    categoria: "posto", 
    foto: require("../../assets/images/pororoca.png"), 
    local: "Av. Mato Grosso, 163 - Centro", 
    telefone: "(67) 3461-3625", 
    horario: "05h às 20h "
   },


  { id: 3, 
    nome: "Farmácia Farma 1000", 
    categoria: "farmacia", 
    foto: require("../../assets/images/farma1000.png"), 
    local: "Av. Weimar Gonçalves Torres - nº 193", 
    telefone: "(67) 3461-9334", 
    horario: "a verificar" },
  { id: 4, 
    nome: "Farmácia Preço Popular", 
    categoria: "farmacia", 
    foto: require("../../assets/images/farmapp.png"), 
    local: "Av. Weimar Gonçalves Torres - nº 348", 
    telefone: "(67) 3461-2763", 
    horario: "08h às 22h" 
  },

  { id: 5, 
    nome: "MERCEDIESEL OFICINA MECÂNICA MD", 
    categoria: "manutencao", 
    foto: require("../../assets/images/mercediesel.png"), 
    local: "Rodovia BR 163, Km 126, Trevo das Araras Rua das Indústrias, 901, Parque Industrial", 
    telefone: "(67) 3461-5874 / (67) 99999-2686", 
    horario: "04h00 às 15h00 de segunda a sexta-feira e das 04h00 às 08h00 aos sábados"
   },

  { id: 6, 
    nome: "Posto Morumbi", 
    categoria: "posto", 
    foto: require("../../assets/images/morumbi.png"), 
    local: "Rod. BR-163 - km. 121,", 
    telefone: "(67) 3461-2803", 
    horario: "06h00 às 22h00" 
  },

  { id: 7, 
    nome: "Posto de Molas e Escapamentos Comboio", 
    categoria: "manutencao", 
    foto: require("../../assets/images/comboio.png"), 
    local: "Avenida Campo Grande, 1043 - Centro", 
    telefone: "(67) 3461-1506", 
    horario: "07h00 às 17h30" 
  },

  { id: 8, 
    nome: "Supermercado C.Vale", 
    categoria: "mercados", 
    foto: require("../../assets/images/cvale.png"), 
    local: " Rua Brasil, 990 - Centro", 
    telefone: "(67) 3461-7477", 
    horario: "07h00 às 20h00"
   },

  { id: 9, 
    nome: "Supermercado Amigão", 
    categoria: "mercados", 
    foto: require("../../assets/images/amigao.png"), 
    local: " Avenida Dourados, 1104, Centro", 
    telefone: "0800 643 3565", 
    horario: "07h00 às 20h00"
 },

  { id: 10, 
    nome: "Auto Elétrica Pesadão Acessorios", 
    categoria: "manutencao", 
    foto: require("../../assets/images/pesadao.png"), 
    local: "  Trevo das Araras-BR 163 KM 126 ", 
    telefone: "(67) 3461-0066", 
    horario: "07h30 às 18h00"
   },

  { id: 11, 
    nome: "Borracharia Froteira 24h", 
    categoria: "manutencao", 
    foto: require("../../assets/images/Bfronteira.png"),
    local: "Av. Amélia Fukuda, 1467 - Portal Residence", 
    telefone: "(67) 8449-7852", 
    horario: "24 HORAS" 
  },

  { id: 12, 
    nome: "Guri Sorvetes", 
    categoria: "sorveterias", 
    foto: require("../../assets/images/guriSorvete.png"), 
    local: "Av. Dourados, 308-centro", 
    telefone: "(67) 99921-2721", 
    horario: "14h às 22:30"
   },

  { id: 13,
    nome: "The Best Açai", 
    categoria: "sorveterias", 
    foto: require("../../assets/images/theBest.png"), 
    local: "Av Campo Grande, 77-centro", 
    telefone: "(67) 98118-2624", 
    horario: "12:30 às 22:00" 
  },

  { id: 14, 
    nome: "Posto de Molas Naviraí", 
    categoria: "manutencao", 
    foto: require("../../assets/images/molasNavirai.png"), 
    local: "Rodovia BR-163, Km 06", 
    telefone: "(67) 99270-1444", 
    horario: "07:00 às 17:00" 
  },

  { id: 15, 
    nome: "Hospital Municipal de Naviraí", 
    categoria: "emergencias", 
    foto: require("../../assets/images/santaCasa.png"), 
    local: "Rua Pelotas, 133-Jardim Vale Encantado", 
    telefone: "(67) 3924-4040", 
    horario: "24:00 Horas" 
  },

  { id: 16, 
    nome: "Hospital Cassems Naviraí", 
    categoria: "emergencias", 
    foto: require("../../assets/images/hospitalCassems.png"), 
    local: "Av. Dourados, 1425, Jardim União", 
    telefone: "(67) 3461-2200", 
    horario: "24:00 Horas" 
  },

  { id: 17, 
    nome: "Policia Rodoviária Federal", 
    categoria: "emergencias", 
    foto: require("../../assets/images/rodoviariaFederal.png"), 
    local: "BR 163-Km 130,5", 
    telefone: "( (67) 3320-3656", 
    horario: "24:00 Horas" 
  },

  { id: 18, 
    nome: "Policia Federal", 
    categoria: "emergencias", 
    foto: require("../../assets/images/federal.png"), 
    local: "Av. Mato Grosso, 1215-Área Industrial-Centro", 
    telefone: " (67) 3409-2800", 
    horario: "08:00-11:00, 13:30-17:00"
   },

  { id: 19, 
    nome: "CCR Naviraí", 
    categoria: "emergencias", 
    foto: require("../../assets/images/CCR.png"), 
    local: "BR-163/MS", 
    telefone: "(67) 0800 648 0163", 
    horario: "24 Horas"
  },

  { id: 20, 
    nome: "12º Batalhão de Polícia Militar de Naviraí - MS", 
    categoria: "emergencias", 
    foto: require("../../assets/images/poliMilitar.png"), 
    local: "Av. Fátima do Sul, 303-Centro", 
    telefone: "190 / (67) 3461-2145",
    horario: "24 Horas" 
  },

  { id: 21, 
    nome: "Polícia Civil-1º Distrito Policial de Naviraí", 
    categoria: "emergencias", 
    foto: require("../../assets/images/poliCivil.png"), 
    local: "Av. Amélia Fukuda, 525-Centro", 
    telefone: "(67) 3461-1215", 
    horario: "7h30 às 11h30 e das 13h30 às 17h30" 
  },

  { id: 22, 
    nome: "Polícia Civil-Delegacia Regional", 
    categoria: "emergencias", 
    foto: require("../../assets/images/regionalCivil.png"), 
    local: "Av. Fátima do Sul, 255-Centro", 
    telefone: "(67) 3461-2125", 
    horario: "A verificar" 
  },

  { id: 23, 
    nome: "Polícia Civil-MS DAM", 
    categoria: "emergencias", 
    foto: require("../../assets/images/DAM.png"), 
    local: "Rua Irineu Bonicontro, 74-Jardim Progresso", 
    telefone: "(67) 3461-5182", 
    horario: "07:00 às 11:00 das 13:00 às 17:00" 
  },

  { id: 24, 
    nome: "Drogaria FuzaFarma", 
    categoria: "farmacia", 
    foto: require("../../assets/images/fuzaFarma.png"), 
    local: "Av. Amélia Fukuda, 359A-Centro", 
    telefone: "(67) 99620-6539", 
    horario: "08:30 às 23:00" 
  },

  { id: 25, 
    nome: "Corpo de Bombeiro", 
    categoria: "emergencia", 
    foto: require("../../assets/images/bombeiro.png"), 
    local: "Av. Amambaí, 852- Centro", 
    telefone: "193 / (67) 3461-3209", 
    horario: "24 Horas"
  },

  { id: 26, 
    nome: "SAMU", 
    categoria: "emergencia", 
    foto: require("../../assets/images/Samu.png"), 
    local: "Av. Amambaí, 211- Centro", 
    telefone: "192 / (67) 2222-2300", 
    horario: "24 Horas" 
  },

  { id: 27, 
    nome: "Lava-Jato MD", 
    categoria: "lavajato", 
    foto: require("../../assets/images/lavajatoMD.png"), 
    local: "Rua das Industrias, 901-Parque Industrial", 
    telefone: "(67) 3461-5874", 
    horario: "07:00 às 11:00 e das 13:00 às 18:00" 
  },

  { id: 28, 
    nome: "Churrascaria Gaúcha Naviraí", 
    categoria: "restaurante", 
    foto: require("../../assets/images/churrascariaGaucha.png"), 
    local: "BR-163, KM 06", 
    telefone: "(67) 98138-7665", 
    horario: "06:00 às 22:00" 
  },

  { id: 29, 
    nome: "Hotel 2 Gaúchos", 
    categoria: "hotel", 
    foto: require("../../assets/images/hotel2Gauchos.png"), 
    local: " R. Belirio Pereira de Souza, 28 - Centro", 
    telefone: "(67) 3461-1302", 
    horario: "24 Horas" 
  },

  { id: 30, 
    nome: "Padaria Brunella", 
    categoria: "padaria", 
    foto: require("../../assets/images/Brunella.png"), 
    local: "R. Severino Gomes da Silva, 304-342 - Jardim Progresso", 
    telefone: "(67) 3461-5134", 
    horario: "06:00h às 20:30h " 
  },
];

export default function Detalhes() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const comercio = lugares.find((l) => l.id === Number(id));

  const [avaliacao, setAvaliacao] = useState(0);
  const [comentario, setComentario] = useState("");
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);
  const [nomePerfil, setNomePerfil] = useState("");

  useEffect(() => {
    carregarPerfil();
  }, []);

  const carregarPerfil = async () => {
    const foto = await AsyncStorage.getItem("fotoPerfil");
    const nome = await AsyncStorage.getItem("nomePerfil");
    if (foto) setFotoPerfil(foto);
    if (nome) setNomePerfil(nome);
  };

  if (!comercio) {
    return (
      <View style={styles.center}>
        <Text>Comércio não encontrado</Text>
      </View>
    );
  }

  const enviarComentario = () => {
    if (!comentario.trim()) return;

    const novoComentario: Comentario = {
      texto: comentario,
      nome: nomePerfil || "Usuário",
      foto: fotoPerfil,
    };

    setComentarios([novoComentario, ...comentarios]);
    setComentario("");
  };

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.voltar}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{comercio.nome}</Text>

      <Image source={comercio.foto} style={styles.image} />

      <View style={styles.infoBox}>
        <Text><Text style={styles.bold}>Local:</Text> {comercio.local}</Text>
        <Text><Text style={styles.bold}>Telefone:</Text> {comercio.telefone}</Text>
        <Text><Text style={styles.bold}>Horário:</Text> {comercio.horario}</Text>
      </View>

      <View style={styles.estrelas}>
        {[1,2,3,4,5].map(n => (
          <Text key={n} onPress={() => setAvaliacao(n)} style={n <= avaliacao ? styles.starAtiva : styles.star}>★</Text>
        ))}
      </View>

      {comentarios.map((c, i) => (
        <View key={i} style={styles.comentario}>
          <View style={styles.usuario}>
            {c.foto ? (
              <Image source={{ uri: c.foto }} style={styles.foto} />
            ) : (
              <View style={styles.fotoPadrao} />
            )}
            <Text style={styles.nomeUsuario}>{c.nome}</Text>
          </View>
          <Text>{c.texto}</Text>
        </View>
      ))}

      <View style={styles.inputBox}>
        <TextInput
          value={comentario}
          onChangeText={setComentario}
          placeholder="Comentar..."
          style={styles.input}
        />
        <TouchableOpacity onPress={enviarComentario}>
          <Text style={styles.enviar}>➤</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:15, backgroundColor:"#e3f2fd" },
  voltar: { fontSize:18, marginBottom:10 },
  title: { fontSize:20, fontWeight:"bold", textAlign:"center", marginBottom:10 },
  image: { width:"100%", height:200, borderRadius:10 },
  infoBox: { marginTop:10, gap:5 },
  bold: { fontWeight:"bold" },
  estrelas: { flexDirection:"row", marginTop:10 },
  star: { fontSize:30, color:"#ccc" },
  starAtiva: { fontSize:30, color:"#FFD700" },
  comentario: { backgroundColor:"#fff", padding:10, borderRadius:10, marginTop:10 },
  usuario: { flexDirection:"row", alignItems:"center", marginBottom:5 },
  foto: { width:30, height:30, borderRadius:15, marginRight:8 },
  fotoPadrao: { width:30, height:30, borderRadius:15, backgroundColor:"#ccc", marginRight:8 },
  nomeUsuario: { fontWeight:"bold" },
  inputBox: { flexDirection:"row", marginTop:10, backgroundColor:"#fff", borderRadius:10, padding:10 },
  input: { flex:1 },
  enviar: { fontSize:22, color:"#2563eb" },
  center:{ flex:1, justifyContent:"center", alignItems:"center" }
});