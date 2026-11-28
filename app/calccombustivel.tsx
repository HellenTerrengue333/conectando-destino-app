
import { Stack } from "expo-router";
import { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";

const API_KEY = process.env.EXPO_PUBLIC_ORS_API_KEY;

const estados = [
  { label: "Acre - AC", value: "AC" },
  { label: "Alagoas - AL", value: "AL" },
  { label: "Amapá - AP", value: "AP" },
  { label: "Amazonas - AM", value: "AM" },
  { label: "Bahia - BA", value: "BA" },
  { label: "Ceará - CE", value: "CE" },
  { label: "Distrito Federal - DF", value: "DF" },
  { label: "Espírito Santo - ES", value: "ES" },
  { label: "Goiás - GO", value: "GO" },
  { label: "Maranhão - MA", value: "MA" },
  { label: "Mato Grosso - MT", value: "MT" },
  { label: "Mato Grosso do Sul - MS", value: "MS" },
  { label: "Minas Gerais - MG", value: "MG" },
  { label: "Pará - PA", value: "PA" },
  { label: "Paraíba - PB", value: "PB" },
  { label: "Paraná - PR", value: "PR" },
  { label: "Pernambuco - PE", value: "PE" },
  { label: "Piauí - PI", value: "PI" },
  { label: "Rio de Janeiro - RJ", value: "RJ" },
  { label: "Rio Grande do Norte - RN", value: "RN" },
  { label: "Rio Grande do Sul - RS", value: "RS" },
  { label: "Rondônia - RO", value: "RO" },
  { label: "Roraima - RR", value: "RR" },
  { label: "Santa Catarina - SC", value: "SC" },
  { label: "São Paulo - SP", value: "SP" },
  { label: "Sergipe - SE", value: "SE" },
  { label: "Tocantins - TO", value: "TO" },
];

type Opcao = {
  label: string;
  value: string;
};

type SeletorProps = {
  titulo: string;
  placeholder: string;
  valor: string;
  opcoes: Opcao[];
  desabilitado?: boolean;
  carregando?: boolean;
  onSelecionar: (valor: string) => void;
};

function Seletor({
  titulo,
  placeholder,
  valor,
  opcoes,
  desabilitado = false,
  carregando = false,
  onSelecionar,
}: SeletorProps) {
  const [modalAberto, setModalAberto] = useState(false);
  const [pesquisa, setPesquisa] = useState("");

  const selecionado = opcoes.find((item) => item.value === valor);

  const filtradas = opcoes.filter((item) =>
    item.label.toLowerCase().includes(pesquisa.toLowerCase())
  );

  return (
    <View style={styles.seletorContainer}>
      <Text style={styles.label}>{titulo}</Text>

      <TouchableOpacity
        style={[
          styles.input,
          styles.seletorBotao,
          desabilitado && styles.seletorDesabilitado,
        ]}
        disabled={desabilitado || carregando}
        onPress={() => {
          setPesquisa("");
          setModalAberto(true);
        }}
      >
        <Text
          style={[
            styles.seletorTexto,
            !selecionado && styles.placeholder,
          ]}
        >
          {carregando
            ? "Carregando cidades..."
            : selecionado?.label || placeholder}
        </Text>

        {carregando ? (
          <ActivityIndicator color="#1e3a8a" />
        ) : (
          <Text style={styles.seta}>▼</Text>
        )}
      </TouchableOpacity>

      <Modal
        visible={modalAberto}
        transparent
        animationType="slide"
        onRequestClose={() => setModalAberto(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>{titulo}</Text>

            <TextInput
              style={styles.modalPesquisa}
              placeholder="Pesquisar..."
              placeholderTextColor="#777"
              value={pesquisa}
              onChangeText={setPesquisa}
              autoFocus
            />

            <FlatList
              data={filtradas}
              keyExtractor={(item) => item.value}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={styles.semResultados}>
                  Nenhuma opção encontrada.
                </Text>
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.opcaoModal}
                  onPress={() => {
                    onSelecionar(item.value);
                    setModalAberto(false);
                    setPesquisa("");
                  }}
                >
                  <Text style={styles.opcaoTexto}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />

            <TouchableOpacity
              style={styles.fecharModal}
              onPress={() => setModalAberto(false)}
            >
              <Text style={styles.buttonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function CalcCombustivel() {
  const [estadoOrigem, setEstadoOrigem] = useState("");
  const [cidadeOrigem, setCidadeOrigem] = useState("");
  const [cidadesOrigem, setCidadesOrigem] = useState<Opcao[]>([]);
  const [carregandoOrigem, setCarregandoOrigem] = useState(false);

  const [estadoDestino, setEstadoDestino] = useState("");
  const [cidadeDestino, setCidadeDestino] = useState("");
  const [cidadesDestino, setCidadesDestino] = useState<Opcao[]>([]);
  const [carregandoDestino, setCarregandoDestino] = useState(false);

  const [distancia, setDistancia] = useState("");
  const [consumo, setConsumo] = useState("");
  const [preco, setPreco] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erroDistancia, setErroDistancia] = useState("");

  const [resultado, setResultado] = useState<{
    litros: string;
    valor: string;
  } | null>(null);

  async function carregarCidades(uf: string): Promise<Opcao[]> {
    const response = await fetch(
      `https://brasilapi.com.br/api/ibge/municipios/v1/${uf}`
    );

    if (!response.ok) {
      throw new Error("Não foi possível carregar as cidades deste estado.");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("A lista de cidades retornada é inválida.");
    }

    return data
      .map((cidade: { nome: string; codigo_ibge: string }) => ({
        label: cidade.nome,
        value: cidade.nome,
      }))
      .sort((a: Opcao, b: Opcao) =>
        a.label.localeCompare(b.label, "pt-BR")
      );
  }

  async function selecionarEstadoOrigem(uf: string) {
    setEstadoOrigem(uf);
    setCidadeOrigem("");
    setCidadesOrigem([]);
    setDistancia("");
    setErroDistancia("");
    setResultado(null);
    setCarregandoOrigem(true);

    try {
      const cidades = await carregarCidades(uf);
      setCidadesOrigem(cidades);
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error
          ? error.message
          : "Erro ao carregar cidades."
      );
    } finally {
      setCarregandoOrigem(false);
    }
  }

  async function selecionarEstadoDestino(uf: string) {
    setEstadoDestino(uf);
    setCidadeDestino("");
    setCidadesDestino([]);
    setDistancia("");
    setErroDistancia("");
    setResultado(null);
    setCarregandoDestino(true);

    try {
      const cidades = await carregarCidades(uf);
      setCidadesDestino(cidades);
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error
          ? error.message
          : "Erro ao carregar cidades."
      );
    } finally {
      setCarregandoDestino(false);
    }
  }

  async function getCoordenadas(cidade: string, uf: string) {
    if (!API_KEY) {
      throw new Error(
        "Chave da API não configurada. Confira o arquivo .env."
      );
    }

    const estado = estados.find((item) => item.value === uf);
    const nomeEstado = estado?.label.replace(` - ${uf}`, "");

    const local = `${cidade}, ${nomeEstado}, Brasil`;

    const url =
      `https://api.heigit.org/pelias/v1/search?api_key=${encodeURIComponent(
        API_KEY
      )}&text=${encodeURIComponent(local)}&boundary.country=BR`;

    const response = await fetch(url);

    let data: any;

    try {
      data = await response.json();
    } catch {
      throw new Error(
        "O serviço de localização retornou uma resposta inválida."
      );
    }

    if (!response.ok) {
      throw new Error(
        data.error?.message ||
          data.message ||
          `Erro ao localizar cidade (${response.status}).`
      );
    }

    if (
      !data.features ||
      data.features.length === 0 ||
      !data.features[0].geometry?.coordinates
    ) {
      throw new Error(`Não encontramos ${cidade} - ${uf}.`);
    }

    const coordenadas = data.features[0].geometry.coordinates;

    if (
      !Array.isArray(coordenadas) ||
      coordenadas.length < 2 ||
      !Number.isFinite(coordenadas[0]) ||
      !Number.isFinite(coordenadas[1])
    ) {
      throw new Error(
        `As coordenadas de ${cidade} - ${uf} são inválidas.`
      );
    }

    return coordenadas;
  }

  async function calcularDistancia() {
    if (carregando) return;

    if (!estadoOrigem || !cidadeOrigem) {
      Alert.alert("Atenção", "Selecione o estado e a cidade de origem.");
      return;
    }

    if (!estadoDestino || !cidadeDestino) {
      Alert.alert("Atenção", "Selecione o estado e a cidade de destino.");
      return;
    }

    if (
      estadoOrigem === estadoDestino &&
      cidadeOrigem === cidadeDestino
    ) {
      Alert.alert("Atenção", "Origem e destino não podem ser iguais.");
      return;
    }

    if (!API_KEY) {
      setErroDistancia(
        "A chave da API não está configurada. Confira o arquivo .env e reinicie o Expo."
      );
      return;
    }

    try {
      setErroDistancia("");
      setCarregando(true);
      setDistancia("");
      setResultado(null);

      const origemCoord = await getCoordenadas(
        cidadeOrigem,
        estadoOrigem
      );

      const destinoCoord = await getCoordenadas(
        cidadeDestino,
        estadoDestino
      );

      const response = await fetch(
        "https://api.heigit.org/openrouteservice/v2/directions/driving-car",
        {
          method: "POST",
          headers: {
            Authorization: API_KEY,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            coordinates: [origemCoord, destinoCoord],
          }),
        }
      );

      let data: any;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "O serviço de rotas retornou uma resposta inválida."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error?.message ||
            data.message ||
            `Erro ao calcular rota (${response.status}).`
        );
      }

      if (!data.routes || data.routes.length === 0) {
        throw new Error("Nenhuma rota encontrada entre as cidades.");
      }

      const km = data.routes[0].summary.distance / 1000;

      if (!Number.isFinite(km) || km <= 0) {
        throw new Error("A distância retornada é inválida.");
      }

      setDistancia(km.toFixed(2));
      setErroDistancia("");
    } catch (error) {
      console.error("Erro na calculadora:", error);

      const mensagem =
        error instanceof Error
          ? error.message
          : "Não foi possível calcular a distância.";

      setErroDistancia(mensagem);
    } finally {
      setCarregando(false);
    }
  }

  function calcular() {
    if (!distancia || !consumo || !preco) {
      Alert.alert("Atenção", "Preencha todos os campos!");
      return;
    }

    const distanciaNum = parseFloat(distancia.replace(",", "."));
    const consumoNum = parseFloat(consumo.replace(",", "."));
    const precoNum = parseFloat(preco.replace(",", "."));

    if (
      !Number.isFinite(distanciaNum) ||
      !Number.isFinite(consumoNum) ||
      !Number.isFinite(precoNum) ||
      distanciaNum <= 0 ||
      consumoNum <= 0 ||
      precoNum <= 0
    ) {
      Alert.alert("Erro", "Informe valores válidos maiores que zero.");
      return;
    }

    const litros = distanciaNum / consumoNum;
    const valorTotal = litros * precoNum;

    setResultado({
      litros: litros.toFixed(2),
      valor: valorTotal.toFixed(2),
    });
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: "Combustível",
          headerStyle: { backgroundColor: "#1e3a8a" },
          headerTintColor: "#fff",
        }}
      />

      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>
            Calculadora de Combustível
          </Text>

          <Text style={styles.subtitulo}>LOCAL DE ORIGEM</Text>

          <Seletor
            titulo="Estado de origem"
            placeholder="Selecione o estado"
            valor={estadoOrigem}
            opcoes={estados}
            onSelecionar={selecionarEstadoOrigem}
          />

          <Seletor
            titulo="Cidade de origem"
            placeholder={
              estadoOrigem
                ? "Selecione a cidade"
                : "Selecione primeiro o estado"
            }
            valor={cidadeOrigem}
            opcoes={cidadesOrigem}
            desabilitado={!estadoOrigem}
            carregando={carregandoOrigem}
            onSelecionar={(cidade) => {
              setCidadeOrigem(cidade);
              setDistancia("");
              setErroDistancia("");
              setResultado(null);
            }}
          />

          <Text style={styles.subtitulo}>LOCAL DE DESTINO</Text>

          <Seletor
            titulo="Estado de destino"
            placeholder="Selecione o estado"
            valor={estadoDestino}
            opcoes={estados}
            onSelecionar={selecionarEstadoDestino}
          />

          <Seletor
            titulo="Cidade de destino"
            placeholder={
              estadoDestino
                ? "Selecione a cidade"
                : "Selecione primeiro o estado"
            }
            valor={cidadeDestino}
            opcoes={cidadesDestino}
            desabilitado={!estadoDestino}
            carregando={carregandoDestino}
            onSelecionar={(cidade) => {
              setCidadeDestino(cidade);
              setDistancia("");
              setErroDistancia("");
              setResultado(null);
            }}
          />

          <TouchableOpacity
            style={[
              styles.buttonGreen,
              carregando && styles.buttonDisabled,
            ]}
            onPress={calcularDistancia}
            disabled={carregando}
          >
            <Text style={styles.buttonText}>
              {carregando
                ? "Calculando distância..."
                : "Calcular distância automática"}
            </Text>
          </TouchableOpacity>

          {erroDistancia !== "" && (
            <Text style={styles.erroDistancia}>
              Erro: {erroDistancia}
            </Text>
          )}

          <Text style={styles.label}>Distância (km)</Text>

          <View
            style={[
              styles.input,
              styles.disabled,
              styles.campoDistancia,
            ]}
          >
            <Text style={styles.textoDistancia}>
              {distancia
                ? `${distancia} km`
                : "A distância aparecerá aqui"}
            </Text>
          </View>

          <Text style={styles.label}>Consumo (km/L)</Text>

          <TextInput
            keyboardType="decimal-pad"
            placeholder="Ex: 10,5"
            placeholderTextColor="#555"
            style={styles.input}
            value={consumo}
            onChangeText={(text) =>
              setConsumo(text.replace(/[^0-9,]/g, ""))
            }
          />

          <Text style={styles.label}>Preço (R$)</Text>

          <TextInput
            keyboardType="decimal-pad"
            placeholder="Ex: 5,79"
            placeholderTextColor="#555"
            style={styles.input}
            value={preco}
            onChangeText={(text) =>
              setPreco(text.replace(/[^0-9,]/g, ""))
            }
          />

          <TouchableOpacity
            style={styles.buttonBlue}
            onPress={calcular}
          >
            <Text style={styles.buttonText}>Calcular gasto</Text>
          </TouchableOpacity>

          {resultado && (
            <View style={styles.result}>
              <Text style={styles.resultText}>
                Litros: {resultado.litros} L
              </Text>

              <Text style={styles.resultText}>
                Total: R$ {resultado.valor}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#1e3a8a",
    borderRadius: 20,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 20,
  },
  subtitulo: {
    color: "#bfdbfe",
    fontSize: 13,
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 12,
    letterSpacing: 1,
  },
  label: {
    color: "#fff",
    marginBottom: 5,
  },
  seletorContainer: {
    marginBottom: 15,
  },
  input: {
    backgroundColor: "#fff",
    color: "#000",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  seletorBotao: {
    marginBottom: 0,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  seletorTexto: {
    color: "#000",
    fontSize: 15,
  },
  placeholder: {
    color: "#777",
  },
  seletorDesabilitado: {
    backgroundColor: "#e5e5e5",
    opacity: 0.8,
  },
  seta: {
    color: "#1e3a8a",
    fontSize: 13,
  },
  disabled: {
    backgroundColor: "#e5e5e5",
    color: "#000",
  },
  campoDistancia: {
    minHeight: 48,
    justifyContent: "center",
  },
  erroDistancia: {
    color: "#fecaca",
    fontSize: 14,
    marginBottom: 12,
    fontWeight: "bold",
  },
  textoDistancia: {
    color: "#000",
    fontSize: 16,
  },
  buttonGreen: {
    backgroundColor: "#16a34a",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 15,
  },
  buttonBlue: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
  result: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#0f172a",
    borderRadius: 10,
  },
  resultText: {
    color: "#fff",
    fontWeight: "bold",
  },
  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    maxHeight: "80%",
  },
  modalTitulo: {
    color: "#1e3a8a",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  modalPesquisa: {
    backgroundColor: "#f1f5f9",
    color: "#000",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  opcaoModal: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  opcaoTexto: {
    color: "#222",
    fontSize: 15,
  },
  semResultados: {
    color: "#666",
    textAlign: "center",
    padding: 20,
  },
  fecharModal: {
    backgroundColor: "#1e3a8a",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
  },
});
