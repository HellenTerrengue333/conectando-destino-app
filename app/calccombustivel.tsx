import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  CalculoCombustivelResponse,
  criarCalculoCombustivel,
  deletarCalculoCombustivel,
  listarCalculosCombustivel,
} from "../services/combustivelService";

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

type Coordenada = {
  latitude: number;
  longitude: number;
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

function formatarDataHora(iso?: string | null) {
  if (!iso) return "";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function extrairMensagemErro(error: any, fallback: string) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.erro ||
    (error instanceof Error ? error.message : null) ||
    fallback
  );
}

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
          style={[styles.seletorTexto, !selecionado && styles.placeholder]}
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
                  <Text style={styles.opcaoTexto}>{item.label}</Text>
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

  const [coordOrigem, setCoordOrigem] = useState<Coordenada | null>(null);
  const [coordDestino, setCoordDestino] = useState<Coordenada | null>(null);

  const [distancia, setDistancia] = useState("");
  const [consumo, setConsumo] = useState("");
  const [preco, setPreco] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroDistancia, setErroDistancia] = useState("");

  const [resultado, setResultado] = useState<{
    litros: string;
    valor: string;
  } | null>(null);

  const [historico, setHistorico] = useState<CalculoCombustivelResponse[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(true);
  const [deletandoUuid, setDeletandoUuid] = useState<string | null>(null);

  async function carregarHistorico() {
    try {
      setCarregandoHistorico(true);
      const lista = await listarCalculosCombustivel();
      setHistorico(lista);
    } catch (error) {
      console.error("Erro ao carregar histórico de combustível:", error);
    } finally {
      setCarregandoHistorico(false);
    }
  }

  useEffect(() => {
    carregarHistorico();
  }, []);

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
      .sort((a: Opcao, b: Opcao) => a.label.localeCompare(b.label, "pt-BR"));
  }

  async function selecionarEstadoOrigem(uf: string) {
    setEstadoOrigem(uf);
    setCidadeOrigem("");
    setCidadesOrigem([]);
    setCoordOrigem(null);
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
        error instanceof Error ? error.message : "Erro ao carregar cidades."
      );
    } finally {
      setCarregandoOrigem(false);
    }
  }

  async function selecionarEstadoDestino(uf: string) {
    setEstadoDestino(uf);
    setCidadeDestino("");
    setCidadesDestino([]);
    setCoordDestino(null);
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
        error instanceof Error ? error.message : "Erro ao carregar cidades."
      );
    } finally {
      setCarregandoDestino(false);
    }
  }

  async function getCoordenadas(
    cidade: string,
    uf: string
  ): Promise<[number, number]> {
    if (!API_KEY) {
      throw new Error("Chave da API não configurada. Confira o arquivo .env.");
    }

    const estado = estados.find((item) => item.value === uf);
    const nomeEstado = estado?.label.replace(` - ${uf}`, "");

    const local = `${cidade}, ${nomeEstado}, Brasil`;

    const url = `https://api.heigit.org/pelias/v1/search?api_key=${encodeURIComponent(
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
      throw new Error(`As coordenadas de ${cidade} - ${uf} são inválidas.`);
    }

    return [coordenadas[0], coordenadas[1]];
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

    if (estadoOrigem === estadoDestino && cidadeOrigem === cidadeDestino) {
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
      setCoordOrigem(null);
      setCoordDestino(null);
      setResultado(null);

      const origemCoord = await getCoordenadas(cidadeOrigem, estadoOrigem);
      const destinoCoord = await getCoordenadas(cidadeDestino, estadoDestino);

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
        throw new Error("O serviço de rotas retornou uma resposta inválida.");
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

      // Pelias/GeoJSON retorna [longitude, latitude]
      setCoordOrigem({
        longitude: origemCoord[0],
        latitude: origemCoord[1],
      });
      setCoordDestino({
        longitude: destinoCoord[0],
        latitude: destinoCoord[1],
      });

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

  async function calcular() {
    if (salvando) return;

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
      distanciaNum < 0.01 ||
      consumoNum < 0.01 ||
      precoNum < 0.01
    ) {
      Alert.alert("Erro", "Informe valores válidos maiores que zero.");
      return;
    }

    if (consumoNum > 999.99 || precoNum > 999.99) {
      Alert.alert(
        "Erro",
        "Consumo e preço devem ser menores ou iguais a 999,99."
      );
      return;
    }

    try {
      setSalvando(true);

      const enderecoOrigem =
        cidadeOrigem && estadoOrigem
          ? `${cidadeOrigem} - ${estadoOrigem}`
          : null;
      const enderecoDestino =
        cidadeDestino && estadoDestino
          ? `${cidadeDestino} - ${estadoDestino}`
          : null;

      const salvo = await criarCalculoCombustivel({
        enderecoOrigem,
        enderecoDestino,
        latitudeOrigem: coordOrigem?.latitude ?? null,
        longitudeOrigem: coordOrigem?.longitude ?? null,
        latitudeDestino: coordDestino?.latitude ?? null,
        longitudeDestino: coordDestino?.longitude ?? null,
        distanciaKm: Number(distanciaNum.toFixed(2)),
        consumoMedio: Number(consumoNum.toFixed(2)),
        precoLitro: Number(precoNum.toFixed(2)),
      });

      setResultado({
        litros: Number(salvo.litrosEstimados).toFixed(2),
        valor: Number(salvo.custoEstimado).toFixed(2),
      });

      setHistorico((prev) => [salvo, ...prev]);
    } catch (error) {
      console.error("Erro ao salvar cálculo de combustível:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(
          error,
          "Não foi possível calcular e salvar o gasto."
        )
      );
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao(item: CalculoCombustivelResponse) {
    Alert.alert(
      "Excluir cálculo",
      "Deseja remover este registro do histórico?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirCalculo(item.uuid),
        },
      ]
    );
  }

  async function excluirCalculo(uuid: string) {
    try {
      setDeletandoUuid(uuid);
      await deletarCalculoCombustivel(uuid);
      setHistorico((prev) => prev.filter((item) => item.uuid !== uuid));
    } catch (error) {
      console.error("Erro ao excluir cálculo:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível excluir o cálculo.")
      );
    } finally {
      setDeletandoUuid(null);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <Stack.Screen
        options={{
          title: "Combustível",
          headerStyle: { backgroundColor: "#1e3a8a" },
          headerTintColor: "#fff",
        }}
      />

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.title}>Calculadora de Combustível</Text>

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
              setCoordOrigem(null);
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
              setCoordDestino(null);
              setDistancia("");
              setErroDistancia("");
              setResultado(null);
            }}
          />

          <TouchableOpacity
            style={[styles.buttonGreen, carregando && styles.buttonDisabled]}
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
            <Text style={styles.erroDistancia}>Erro: {erroDistancia}</Text>
          )}

          <Text style={styles.label}>Distância (km)</Text>

          <View style={[styles.input, styles.disabled, styles.campoDistancia]}>
            <Text style={styles.textoDistancia}>
              {distancia ? `${distancia} km` : "A distância aparecerá aqui"}
            </Text>
          </View>

          <Text style={styles.label}>Consumo (km/L)</Text>

          <TextInput
            keyboardType="decimal-pad"
            placeholder="Ex: 10,5"
            placeholderTextColor="#555"
            style={styles.input}
            value={consumo}
            onChangeText={(text) => setConsumo(text.replace(/[^0-9,]/g, ""))}
          />

          <Text style={styles.label}>Preço (R$)</Text>

          <TextInput
            keyboardType="decimal-pad"
            placeholder="Ex: 5,79"
            placeholderTextColor="#555"
            style={styles.input}
            value={preco}
            onChangeText={(text) => setPreco(text.replace(/[^0-9,]/g, ""))}
          />

          <TouchableOpacity
            style={[styles.buttonBlue, salvando && styles.buttonDisabled]}
            onPress={calcular}
            disabled={salvando}
          >
            <Text style={styles.buttonText}>
              {salvando ? "Calculando e salvando..." : "Calcular gasto"}
            </Text>
          </TouchableOpacity>

          {resultado && (
            <View style={styles.result}>
              <Text style={styles.resultText}>Litros: {resultado.litros} L</Text>
              <Text style={styles.resultText}>Total: R$ {resultado.valor}</Text>
            </View>
          )}
        </View>

        <View style={styles.historicoContainer}>
          <Text style={styles.historicoTitulo}>Histórico de Cálculos</Text>

          {carregandoHistorico ? (
            <ActivityIndicator
              color="#1e3a8a"
              style={{ marginVertical: 20 }}
            />
          ) : historico.length === 0 ? (
            <Text style={styles.historicoVazio}>
              Nenhum cálculo salvo ainda.
            </Text>
          ) : (
            historico.map((item) => (
              <View key={item.uuid} style={styles.historicoCard}>
                <View style={styles.historicoTopo}>
                  <Text style={styles.historicoRota}>
                    {item.enderecoOrigem || "Origem"} →{" "}
                    {item.enderecoDestino || "Destino"}
                  </Text>

                  <TouchableOpacity
                    style={[
                      styles.botaoExcluir,
                      deletandoUuid === item.uuid && styles.buttonDisabled,
                    ]}
                    disabled={deletandoUuid === item.uuid}
                    onPress={() => confirmarExclusao(item)}
                  >
                    <Text style={styles.botaoExcluirTexto}>
                      {deletandoUuid === item.uuid ? "..." : "Excluir"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.historicoData}>
                  {formatarDataHora(item.dataCalculo)}
                </Text>

                <Text style={styles.historicoDetalhe}>
                  Distância: {Number(item.distanciaKm).toFixed(2)} km | Consumo:{" "}
                  {Number(item.consumoMedio).toFixed(2)} km/L | Preço: R${" "}
                  {Number(item.precoLitro).toFixed(2)}
                </Text>

                <Text style={styles.historicoResumo}>
                  {Number(item.litrosEstimados).toFixed(2)} L • R${" "}
                  {Number(item.custoEstimado).toFixed(2)}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    padding: 20,
    paddingBottom: 36,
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
  historicoContainer: {
    marginTop: 24,
  },
  historicoTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e3a8a",
    marginBottom: 12,
  },
  historicoVazio: {
    color: "#64748b",
    textAlign: "center",
    paddingVertical: 16,
  },
  historicoCard: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  historicoTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  historicoRota: {
    flex: 1,
    fontSize: 15,
    fontWeight: "bold",
    color: "#0f172a",
  },
  botaoExcluir: {
    backgroundColor: "#dc2626",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  botaoExcluirTexto: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  historicoData: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
    marginBottom: 6,
  },
  historicoDetalhe: {
    fontSize: 13,
    color: "#334155",
    marginBottom: 6,
  },
  historicoResumo: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1e3a8a",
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