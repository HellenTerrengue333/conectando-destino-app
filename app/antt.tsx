import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  AnttResponse,
  atualizarAntt,
  criarAntt,
  deletarAntt,
  listarAntts,
} from "../services/anttService";
import {
  CnhResponse,
  atualizarCnh,
  criarCnh,
  deletarCnh,
  listarCnhs,
} from "../services/cnhService";
import {
  DocumentoVeiculoResponse,
  atualizarDocumentoVeiculo,
  criarDocumentoVeiculo,
  deletarDocumentoVeiculo,
  listarDocumentosVeiculo,
} from "../services/documentoVeiculoService";
import {
  SeguroVeiculoResponse,
  atualizarSeguroVeiculo,
  criarSeguroVeiculo,
  deletarSeguroVeiculo,
  listarSegurosVeiculo,
} from "../services/seguroVeiculoService";
import {
  VeiculoResponse,
  atualizarVeiculo,
  criarVeiculo,
  deletarVeiculo,
  listarVeiculos,
} from "../services/veiculoService";

const { width } = Dimensions.get("window");

type Docs = {
  antt: string | null;
  cnh: string | null;
  veiculo: string | null;
  seguro: string | null;
};

const CATEGORIAS_ANTT = ["TAC", "ETC", "CTC"];
const STATUS_ANTT = ["Ativo", "Inativo", "Vencido", "Suspenso"];
const CATEGORIAS_CNH = ["A", "B", "C", "D", "E", "AB", "AC", "AD", "AE"];
const REGEX_PLACA = /^[A-Za-z]{3}-?[0-9][A-Za-z0-9][0-9]{2}$/;
const REGEX_RENAVAM = /^[0-9]{9,11}$/;

function aplicarMascaraData(valor: string): string {
  const digitos = valor.replace(/\D/g, "").slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

function formatarDataBR(iso?: string | null): string {
  if (!iso) return "";
  const partes = iso.split("-");
  if (partes.length !== 3) return iso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function converterDataParaISO(dataBR: string): string | null {
  const match = dataBR.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;

  const dia = Number(match[1]);
  const mes = Number(match[2]);
  const ano = Number(match[3]);

  if (mes < 1 || mes > 12 || dia < 1 || dia > 31 || ano < 1900 || ano > 2100) {
    return null;
  }

  const data = new Date(ano, mes - 1, dia);

  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return null;
  }

  const dataISO = `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

  if (dataISO.length === 10) {
    return dataISO;
  }

  return null;
}

function extrairMensagemErro(error: any, fallback: string): string {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.erro ||
    error?.response?.data?.detail ||
    (error instanceof Error ? error.message : null) ||
    fallback
  );
}

export default function Antt() {
  const [docs, setDocs] = useState<Docs>({
    antt: null,
    cnh: null,
    veiculo: null,
    seguro: null,
  });

  const [modalImagem, setModalImagem] = useState<string | null>(null);
  const [modalOpcao, setModalOpcao] = useState<keyof Docs | null>(null);

  // Estados da integração ANTT (/antt)
  const [antts, setAntts] = useState<AnttResponse[]>([]);
  const [carregandoAntts, setCarregandoAntts] = useState(true);
  const [modalAnttAberto, setModalAnttAberto] = useState(false);
  const [editandoUuid, setEditandoUuid] = useState<string | null>(null);
  const [numeroRntrc, setNumeroRntrc] = useState("");
  const [categoria, setCategoria] = useState("");
  const [dataValidade, setDataValidade] = useState("");
  const [status, setStatus] = useState("Ativo");
  const [salvandoAntt, setSalvandoAntt] = useState(false);
  const [deletandoUuid, setDeletandoUuid] = useState<string | null>(null);

  // Estados da integração CNH (/cnh)
  const [cnhs, setCnhs] = useState<CnhResponse[]>([]);
  const [carregandoCnhs, setCarregandoCnhs] = useState(true);
  const [modalCnhAberto, setModalCnhAberto] = useState(false);
  const [editandoCnhUuid, setEditandoCnhUuid] = useState<string | null>(null);
  const [numeroRegistroCnh, setNumeroRegistroCnh] = useState("");
  const [categoriaCnh, setCategoriaCnh] = useState("");
  const [dataEmissaoCnh, setDataEmissaoCnh] = useState("");
  const [dataValidadeCnh, setDataValidadeCnh] = useState("");
  const [salvandoCnh, setSalvandoCnh] = useState(false);
  const [deletandoCnhUuid, setDeletandoCnhUuid] = useState<string | null>(null);

  // Estados da integração Veículos (/veiculos), Documentos (/documentos) e Seguros (/seguros)
  const [veiculos, setVeiculos] = useState<VeiculoResponse[]>([]);
  const [documentosPorVeiculo, setDocumentosPorVeiculo] = useState<
    Record<string, DocumentoVeiculoResponse[]>
  >({});
  const [segurosPorVeiculo, setSegurosPorVeiculo] = useState<
    Record<string, SeguroVeiculoResponse[]>
  >({});
  const [carregandoVeiculos, setCarregandoVeiculos] = useState(true);

  const [modalVeiculoAberto, setModalVeiculoAberto] = useState(false);
  const [editandoVeiculoUuid, setEditandoVeiculoUuid] = useState<string | null>(
    null
  );
  const [placaVeiculo, setPlacaVeiculo] = useState("");
  const [renavamVeiculo, setRenavamVeiculo] = useState("");
  const [modeloVeiculo, setModeloVeiculo] = useState("");
  const [anoFabricacaoVeiculo, setAnoFabricacaoVeiculo] = useState("");
  const [salvandoVeiculo, setSalvandoVeiculo] = useState(false);
  const [deletandoVeiculoUuid, setDeletandoVeiculoUuid] = useState<
    string | null
  >(null);

  const [modalDocVeiculoAberto, setModalDocVeiculoAberto] = useState(false);
  const [veiculoDocSelecionado, setVeiculoDocSelecionado] =
    useState<VeiculoResponse | null>(null);
  const [editandoDocVeiculoUuid, setEditandoDocVeiculoUuid] = useState<
    string | null
  >(null);
  const [anoExercicioDoc, setAnoExercicioDoc] = useState("");
  const [salvandoDocVeiculo, setSalvandoDocVeiculo] = useState(false);
  const [deletandoDocVeiculoUuid, setDeletandoDocVeiculoUuid] = useState<
    string | null
  >(null);

  // Estados do modal de Seguro do Veículo
  const [modalSeguroAberto, setModalSeguroAberto] = useState(false);
  const [veiculoSeguroSelecionado, setVeiculoSeguroSelecionado] =
    useState<VeiculoResponse | null>(null);
  const [editandoSeguroUuid, setEditandoSeguroUuid] = useState<string | null>(
    null
  );
  const [nomeSeguradora, setNomeSeguradora] = useState("");
  const [numeroApolice, setNumeroApolice] = useState("");
  const [dataInicioVigencia, setDataInicioVigencia] = useState("");
  const [dataFimVigencia, setDataFimVigencia] = useState("");
  const [salvandoSeguro, setSalvandoSeguro] = useState(false);
  const [deletandoSeguroUuid, setDeletandoSeguroUuid] = useState<string | null>(
    null
  );

  useEffect(() => {
    carregarDocsLocais();
    carregarAntts();
    carregarCnhs();
    carregarVeiculosDocumentosESeguros();
  }, []);

  async function carregarDocsLocais() {
    const data = await AsyncStorage.getItem("docs");
    if (data) setDocs(JSON.parse(data));
  }

  async function carregarAntts() {
    try {
      setCarregandoAntts(true);
      const lista = await listarAntts();
      setAntts(lista);
    } catch (error) {
      console.error("Erro ao carregar ANTT:", error);
    } finally {
      setCarregandoAntts(false);
    }
  }

  async function carregarCnhs() {
    try {
      setCarregandoCnhs(true);
      const lista = await listarCnhs();
      setCnhs(lista);
    } catch (error) {
      console.error("Erro ao carregar CNH:", error);
    } finally {
      setCarregandoCnhs(false);
    }
  }

  async function carregarVeiculosDocumentosESeguros() {
    try {
      setCarregandoVeiculos(true);
      const listaVeiculos = await listarVeiculos();
      setVeiculos(listaVeiculos);

      const entradas = await Promise.all(
        listaVeiculos.map(
          async (
            v
          ): Promise<
            [string, DocumentoVeiculoResponse[], SeguroVeiculoResponse[]]
          > => {
            const [listaDocs, listaSeguros] = await Promise.all([
              listarDocumentosVeiculo(v.uuid).catch((error) => {
                console.error(
                  `Erro ao carregar documentos de ${v.placa}:`,
                  error
                );
                return [] as DocumentoVeiculoResponse[];
              }),
              listarSegurosVeiculo(v.uuid).catch((error) => {
                console.error(`Erro ao carregar seguros de ${v.placa}:`, error);
                return [] as SeguroVeiculoResponse[];
              }),
            ]);

            return [v.uuid, listaDocs, listaSeguros];
          }
        )
      );

      const mapaDocs: Record<string, DocumentoVeiculoResponse[]> = {};
      const mapaSeguros: Record<string, SeguroVeiculoResponse[]> = {};
      for (const [veiculoUuid, listaDocs, listaSeguros] of entradas) {
        mapaDocs[veiculoUuid] = listaDocs;
        mapaSeguros[veiculoUuid] = listaSeguros;
      }
      setDocumentosPorVeiculo(mapaDocs);
      setSegurosPorVeiculo(mapaSeguros);
    } catch (error) {
      console.error("Erro ao carregar veículos:", error);
    } finally {
      setCarregandoVeiculos(false);
    }
  }

  async function salvarDocsLocais(novosDocs: Docs) {
    setDocs(novosDocs);
    await AsyncStorage.setItem("docs", JSON.stringify(novosDocs));
  }

  async function camera(tipo: keyof Docs) {
    const result = await ImagePicker.launchCameraAsync({
      quality: 1,
      allowsEditing: true,
    });

    if (!result.canceled) {
      const novo = { ...docs, [tipo]: result.assets[0].uri };
      salvarDocsLocais(novo);
    }

    setModalOpcao(null);
  }

  async function galeria(tipo: keyof Docs) {
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 1,
      allowsEditing: true,
    });

    if (!result.canceled) {
      const novo = { ...docs, [tipo]: result.assets[0].uri };
      salvarDocsLocais(novo);
    }

    setModalOpcao(null);
  }

  function removerFoto(tipo: keyof Docs) {
    const novo = { ...docs, [tipo]: null };
    salvarDocsLocais(novo);
  }

  // --- Ações ANTT ---
  function abrirModalNovoAntt() {
    setEditandoUuid(null);
    setNumeroRntrc("");
    setCategoria("TAC");
    setDataValidade("");
    setStatus("Ativo");
    setModalAnttAberto(true);
  }

  function abrirModalEditarAntt(item: AnttResponse) {
    setEditandoUuid(item.uuid);
    setNumeroRntrc(item.numeroRntrc);
    setCategoria(item.categoria);
    setDataValidade(formatarDataBR(item.dataValidade));
    setStatus(item.status || "Ativo");
    setModalAnttAberto(true);
  }

  async function salvarAntt() {
    if (salvandoAntt) return;

    const rntrcLimpo = numeroRntrc.trim();
    const categoriaLimpa = categoria.trim();

    if (!rntrcLimpo) {
      Alert.alert("Atenção", "Informe o número RNTRC.");
      return;
    }

    if (rntrcLimpo.length > 20) {
      Alert.alert("Atenção", "O número RNTRC deve ter no máximo 20 caracteres.");
      return;
    }

    if (!categoriaLimpa) {
      Alert.alert("Atenção", "Informe a categoria da ANTT.");
      return;
    }

    if (categoriaLimpa.length > 20) {
      Alert.alert("Atenção", "A categoria deve ter no máximo 20 caracteres.");
      return;
    }

    const dataISO = converterDataParaISO(dataValidade.trim());
    if (!dataISO) {
      Alert.alert(
        "Atenção",
        "Informe uma data de validade válida no formato DD/MM/AAAA."
      );
      return;
    }

    try {
      setSalvandoAntt(true);

      if (editandoUuid) {
        const atualizado = await atualizarAntt(editandoUuid, {
          numeroRntrc: rntrcLimpo,
          categoria: categoriaLimpa,
          dataValidade: dataISO,
          status: status.trim() || "Ativo",
        });

        setAntts((prev) =>
          prev.map((item) => (item.uuid === editandoUuid ? atualizado : item))
        );
      } else {
        const criado = await criarAntt({
          numeroRntrc: rntrcLimpo,
          categoria: categoriaLimpa,
          dataValidade: dataISO,
        });

        setAntts((prev) => [criado, ...prev]);
      }

      setModalAnttAberto(false);
    } catch (error) {
      console.error("Erro ao salvar ANTT:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível salvar os dados da ANTT.")
      );
    } finally {
      setSalvandoAntt(false);
    }
  }

  function confirmarExclusaoAntt(item: AnttResponse) {
    Alert.alert(
      "Excluir ANTT",
      `Deseja remover o registro RNTRC ${item.numeroRntrc}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirAntt(item.uuid),
        },
      ]
    );
  }

  async function excluirAntt(uuid: string) {
    try {
      setDeletandoUuid(uuid);
      await deletarAntt(uuid);
      setAntts((prev) => prev.filter((item) => item.uuid !== uuid));
    } catch (error) {
      console.error("Erro ao excluir ANTT:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível excluir a ANTT.")
      );
    } finally {
      setDeletandoUuid(null);
    }
  }

  // --- Ações CNH ---
  function abrirModalNovaCnh() {
    setEditandoCnhUuid(null);
    setNumeroRegistroCnh("");
    setCategoriaCnh("E");
    setDataEmissaoCnh("");
    setDataValidadeCnh("");
    setModalCnhAberto(true);
  }

  function abrirModalEditarCnh(item: CnhResponse) {
    setEditandoCnhUuid(item.uuid);
    setNumeroRegistroCnh(item.numeroRegistro);
    setCategoriaCnh(item.categoria);
    setDataEmissaoCnh(formatarDataBR(item.dataEmissao));
    setDataValidadeCnh(formatarDataBR(item.dataValidade));
    setModalCnhAberto(true);
  }

  async function salvarCnh() {
    if (salvandoCnh) return;

    const registroLimpo = numeroRegistroCnh.trim();
    const categoriaLimpa = categoriaCnh.trim().toUpperCase();

    if (!registroLimpo) {
      Alert.alert("Atenção", "Informe o número de registro da CNH.");
      return;
    }

    if (registroLimpo.length > 20) {
      Alert.alert(
        "Atenção",
        "O número de registro deve ter no máximo 20 caracteres."
      );
      return;
    }

    if (!categoriaLimpa) {
      Alert.alert("Atenção", "Informe a categoria da CNH.");
      return;
    }

    if (categoriaLimpa.length > 5) {
      Alert.alert("Atenção", "A categoria deve ter no máximo 5 caracteres.");
      return;
    }

    const emissaoISO = converterDataParaISO(dataEmissaoCnh.trim());
    if (!emissaoISO) {
      Alert.alert(
        "Atenção",
        "Informe uma data de emissão válida no formato DD/MM/AAAA."
      );
      return;
    }

    const validadeISO = converterDataParaISO(dataValidadeCnh.trim());
    if (!validadeISO) {
      Alert.alert(
        "Atenção",
        "Informe uma data de validade válida no formato DD/MM/AAAA."
      );
      return;
    }

    if (validadeISO <= emissaoISO) {
      Alert.alert(
        "Atenção",
        "A data de validade deve ser posterior à data de emissão."
      );
      return;
    }

    try {
      setSalvandoCnh(true);

      const payload = {
        numeroRegistro: registroLimpo,
        categoria: categoriaLimpa,
        dataEmissao: emissaoISO,
        dataValidade: validadeISO,
      };

      if (editandoCnhUuid) {
        const atualizada = await atualizarCnh(editandoCnhUuid, payload);
        setCnhs((prev) =>
          prev.map((item) => (item.uuid === editandoCnhUuid ? atualizada : item))
        );
      } else {
        const criada = await criarCnh(payload);
        setCnhs((prev) => [criada, ...prev]);
      }

      setModalCnhAberto(false);
    } catch (error) {
      console.error("Erro ao salvar CNH:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível salvar os dados da CNH.")
      );
    } finally {
      setSalvandoCnh(false);
    }
  }

  function confirmarExclusaoCnh(item: CnhResponse) {
    Alert.alert(
      "Excluir CNH",
      `Deseja remover o registro ${item.numeroRegistro}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirCnh(item.uuid),
        },
      ]
    );
  }

  async function excluirCnh(uuid: string) {
    try {
      setDeletandoCnhUuid(uuid);
      await deletarCnh(uuid);
      setCnhs((prev) => prev.filter((item) => item.uuid !== uuid));
    } catch (error) {
      console.error("Erro ao excluir CNH:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível excluir a CNH.")
      );
    } finally {
      setDeletandoCnhUuid(null);
    }
  }

  // --- Ações Veículos ---
  function abrirModalNovoVeiculo() {
    setEditandoVeiculoUuid(null);
    setPlacaVeiculo("");
    setRenavamVeiculo("");
    setModeloVeiculo("");
    setAnoFabricacaoVeiculo("");
    setModalVeiculoAberto(true);
  }

  function abrirModalEditarVeiculo(veiculo: VeiculoResponse) {
    setEditandoVeiculoUuid(veiculo.uuid);
    setPlacaVeiculo(veiculo.placa);
    setRenavamVeiculo(veiculo.renavam);
    setModeloVeiculo(veiculo.modelo || "");
    setAnoFabricacaoVeiculo(
      veiculo.anoFabricacao ? String(veiculo.anoFabricacao) : ""
    );
    setModalVeiculoAberto(true);
  }

  async function salvarVeiculo() {
    if (salvandoVeiculo) return;

    const placaLimpa = placaVeiculo.trim().toUpperCase();
    const renavamLimpo = renavamVeiculo.replace(/\D/g, "");
    const modeloLimpo = modeloVeiculo.trim();
    const anoTexto = anoFabricacaoVeiculo.replace(/\D/g, "");

    if (!REGEX_PLACA.test(placaLimpa)) {
      Alert.alert(
        "Atenção",
        "Placa inválida. Use o formato ABC-1234 ou ABC1D23."
      );
      return;
    }

    if (!REGEX_RENAVAM.test(renavamLimpo)) {
      Alert.alert("Atenção", "O RENAVAM deve ter de 9 a 11 números.");
      return;
    }

    if (modeloLimpo.length > 100) {
      Alert.alert("Atenção", "O modelo deve ter no máximo 100 caracteres.");
      return;
    }

    let anoNumero: number | null = null;
    if (anoTexto) {
      anoNumero = Number(anoTexto);
      const anoMaximo = new Date().getFullYear() + 1;
      if (isNaN(anoNumero) || anoNumero < 1900 || anoNumero > anoMaximo) {
        Alert.alert(
          "Atenção",
          `Informe um ano de fabricação entre 1900 e ${anoMaximo}.`
        );
        return;
      }
    }

    try {
      setSalvandoVeiculo(true);

      const payload = {
        placa: placaLimpa,
        renavam: renavamLimpo,
        modelo: modeloLimpo || null,
        anoFabricacao: anoNumero,
      };

      if (editandoVeiculoUuid) {
        const atualizado = await atualizarVeiculo(editandoVeiculoUuid, payload);
        setVeiculos((prev) =>
          prev
            .map((v) => (v.uuid === editandoVeiculoUuid ? atualizado : v))
            .sort((a, b) => a.placa.localeCompare(b.placa))
        );
      } else {
        const criado = await criarVeiculo(payload);
        setVeiculos((prev) =>
          [...prev, criado].sort((a, b) => a.placa.localeCompare(b.placa))
        );
        setDocumentosPorVeiculo((prev) => ({ ...prev, [criado.uuid]: [] }));
        setSegurosPorVeiculo((prev) => ({ ...prev, [criado.uuid]: [] }));
      }

      setModalVeiculoAberto(false);
    } catch (error) {
      console.error("Erro ao salvar veículo:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível salvar o veículo.")
      );
    } finally {
      setSalvandoVeiculo(false);
    }
  }

  function confirmarExclusaoVeiculo(veiculo: VeiculoResponse) {
    Alert.alert(
      "Excluir Veículo",
      `Deseja remover o veículo de placa ${veiculo.placa}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirVeiculo(veiculo.uuid),
        },
      ]
    );
  }

  async function excluirVeiculo(uuid: string) {
    try {
      setDeletandoVeiculoUuid(uuid);
      await deletarVeiculo(uuid);
      setVeiculos((prev) => prev.filter((v) => v.uuid !== uuid));
      setDocumentosPorVeiculo((prev) => {
        const copia = { ...prev };
        delete copia[uuid];
        return copia;
      });
      setSegurosPorVeiculo((prev) => {
        const copia = { ...prev };
        delete copia[uuid];
        return copia;
      });
    } catch (error) {
      console.error("Erro ao excluir veículo:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível excluir o veículo.")
      );
    } finally {
      setDeletandoVeiculoUuid(null);
    }
  }

  // --- Ações Documentos do Veículo ---
  function abrirModalNovoDocVeiculo(veiculo: VeiculoResponse) {
    setVeiculoDocSelecionado(veiculo);
    setEditandoDocVeiculoUuid(null);
    setAnoExercicioDoc(String(new Date().getFullYear()));
    setModalDocVeiculoAberto(true);
  }

  function abrirModalEditarDocVeiculo(
    veiculo: VeiculoResponse,
    doc: DocumentoVeiculoResponse
  ) {
    setVeiculoDocSelecionado(veiculo);
    setEditandoDocVeiculoUuid(doc.uuid);
    setAnoExercicioDoc(String(doc.anoExercicio));
    setModalDocVeiculoAberto(true);
  }

  async function salvarDocVeiculo() {
    if (salvandoDocVeiculo || !veiculoDocSelecionado) return;

    const anoLimpo = anoExercicioDoc.replace(/\D/g, "");
    const anoNumero = Number(anoLimpo);

    if (!anoLimpo || isNaN(anoNumero) || anoNumero < 1990 || anoNumero > 2100) {
      Alert.alert("Atenção", "Informe um ano de exercício entre 1990 e 2100.");
      return;
    }

    const veiculoUuid = veiculoDocSelecionado.uuid;

    try {
      setSalvandoDocVeiculo(true);

      if (editandoDocVeiculoUuid) {
        const atualizado = await atualizarDocumentoVeiculo(
          veiculoUuid,
          editandoDocVeiculoUuid,
          { anoExercicio: anoNumero }
        );
        setDocumentosPorVeiculo((prev) => ({
          ...prev,
          [veiculoUuid]: (prev[veiculoUuid] || [])
            .map((d) => (d.uuid === editandoDocVeiculoUuid ? atualizado : d))
            .sort((a, b) => b.anoExercicio - a.anoExercicio),
        }));
      } else {
        const criado = await criarDocumentoVeiculo(veiculoUuid, {
          anoExercicio: anoNumero,
        });
        setDocumentosPorVeiculo((prev) => ({
          ...prev,
          [veiculoUuid]: [criado, ...(prev[veiculoUuid] || [])].sort(
            (a, b) => b.anoExercicio - a.anoExercicio
          ),
        }));
      }

      setModalDocVeiculoAberto(false);
    } catch (error) {
      console.error("Erro ao salvar documento do veículo:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(
          error,
          "Não foi possível salvar o documento do veículo."
        )
      );
    } finally {
      setSalvandoDocVeiculo(false);
    }
  }

  function confirmarExclusaoDocVeiculo(
    veiculo: VeiculoResponse,
    doc: DocumentoVeiculoResponse
  ) {
    Alert.alert(
      "Excluir Documento",
      `Deseja remover o documento exercício ${doc.anoExercicio} do veículo ${veiculo.placa}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirDocVeiculo(veiculo.uuid, doc.uuid),
        },
      ]
    );
  }

  async function excluirDocVeiculo(veiculoUuid: string, documentoUuid: string) {
    try {
      setDeletandoDocVeiculoUuid(documentoUuid);
      await deletarDocumentoVeiculo(veiculoUuid, documentoUuid);
      setDocumentosPorVeiculo((prev) => ({
        ...prev,
        [veiculoUuid]: (prev[veiculoUuid] || []).filter(
          (d) => d.uuid !== documentoUuid
        ),
      }));
    } catch (error) {
      console.error("Erro ao excluir documento do veículo:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(
          error,
          "Não foi possível excluir o documento do veículo."
        )
      );
    } finally {
      setDeletandoDocVeiculoUuid(null);
    }
  }

  // --- Ações Seguros do Veículo ---
  function abrirModalNovoSeguro(veiculo: VeiculoResponse) {
    setVeiculoSeguroSelecionado(veiculo);
    setEditandoSeguroUuid(null);
    setNomeSeguradora("");
    setNumeroApolice("");
    setDataInicioVigencia("");
    setDataFimVigencia("");
    setModalSeguroAberto(true);
  }

  function abrirModalEditarSeguro(
    veiculo: VeiculoResponse,
    seguro: SeguroVeiculoResponse
  ) {
    setVeiculoSeguroSelecionado(veiculo);
    setEditandoSeguroUuid(seguro.uuid);
    setNomeSeguradora(seguro.nomeSeguradora);
    setNumeroApolice(seguro.numeroApolice);
    setDataInicioVigencia(formatarDataBR(seguro.dataInicioVigencia));
    setDataFimVigencia(formatarDataBR(seguro.dataFimVigencia));
    setModalSeguroAberto(true);
  }

  async function salvarSeguro() {
    if (salvandoSeguro || !veiculoSeguroSelecionado) return;

    const seguradoraLimpa = nomeSeguradora.trim();
    const apoliceLimpa = numeroApolice.trim();

    if (!seguradoraLimpa) {
      Alert.alert("Atenção", "Informe o nome da seguradora.");
      return;
    }

    if (seguradoraLimpa.length > 100) {
      Alert.alert(
        "Atenção",
        "O nome da seguradora deve ter no máximo 100 caracteres."
      );
      return;
    }

    if (!apoliceLimpa) {
      Alert.alert("Atenção", "Informe o número da apólice.");
      return;
    }

    if (apoliceLimpa.length > 50) {
      Alert.alert(
        "Atenção",
        "O número da apólice deve ter no máximo 50 caracteres."
      );
      return;
    }

    const inicioISO = converterDataParaISO(dataInicioVigencia.trim());
    if (!inicioISO) {
      Alert.alert(
        "Atenção",
        "Informe uma data de início válida no formato DD/MM/AAAA."
      );
      return;
    }

    const fimISO = converterDataParaISO(dataFimVigencia.trim());
    if (!fimISO) {
      Alert.alert(
        "Atenção",
        "Informe uma data de fim válida no formato DD/MM/AAAA."
      );
      return;
    }

    if (fimISO <= inicioISO) {
      Alert.alert(
        "Atenção",
        "O fim da vigência deve ser posterior ao início."
      );
      return;
    }

    const veiculoUuid = veiculoSeguroSelecionado.uuid;

    try {
      setSalvandoSeguro(true);

      const payload = {
        nomeSeguradora: seguradoraLimpa,
        numeroApolice: apoliceLimpa,
        dataInicioVigencia: inicioISO,
        dataFimVigencia: fimISO,
      };

      if (editandoSeguroUuid) {
        const atualizado = await atualizarSeguroVeiculo(
          veiculoUuid,
          editandoSeguroUuid,
          payload
        );
        setSegurosPorVeiculo((prev) => ({
          ...prev,
          [veiculoUuid]: (prev[veiculoUuid] || [])
            .map((s) => (s.uuid === editandoSeguroUuid ? atualizado : s))
            .sort((a, b) => b.dataFimVigencia.localeCompare(a.dataFimVigencia)),
        }));
      } else {
        const criado = await criarSeguroVeiculo(veiculoUuid, payload);
        setSegurosPorVeiculo((prev) => ({
          ...prev,
          [veiculoUuid]: [criado, ...(prev[veiculoUuid] || [])].sort((a, b) =>
            b.dataFimVigencia.localeCompare(a.dataFimVigencia)
          ),
        }));
      }

      setModalSeguroAberto(false);
    } catch (error) {
      console.error("Erro ao salvar seguro:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível salvar o seguro.")
      );
    } finally {
      setSalvandoSeguro(false);
    }
  }

  function confirmarExclusaoSeguro(
    veiculo: VeiculoResponse,
    seguro: SeguroVeiculoResponse
  ) {
    Alert.alert(
      "Excluir Seguro",
      `Deseja remover a apólice ${seguro.numeroApolice} (${seguro.nomeSeguradora}) do veículo ${veiculo.placa}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirSeguro(veiculo.uuid, seguro.uuid),
        },
      ]
    );
  }

  async function excluirSeguro(veiculoUuid: string, seguroUuid: string) {
    try {
      setDeletandoSeguroUuid(seguroUuid);
      await deletarSeguroVeiculo(veiculoUuid, seguroUuid);
      setSegurosPorVeiculo((prev) => ({
        ...prev,
        [veiculoUuid]: (prev[veiculoUuid] || []).filter(
          (s) => s.uuid !== seguroUuid
        ),
      }));
    } catch (error) {
      console.error("Erro ao excluir seguro:", error);
      Alert.alert(
        "Erro",
        extrairMensagemErro(error, "Não foi possível excluir o seguro.")
      );
    } finally {
      setDeletandoSeguroUuid(null);
    }
  }

  function estiloBadgeVerificacao(statusVerificacao?: string) {
    const s = (statusVerificacao || "").toLowerCase();
    if (s === "aprovado" || s === "verificado" || s === "ativo") {
      return styles.statusAtivo;
    }
    if (s === "rejeitado" || s === "recusado") {
      return styles.statusRejeitado;
    }
    return styles.statusInativo;
  }

  function Card({
    titulo,
    tipo,
    children,
  }: {
    titulo: string;
    tipo: keyof Docs;
    children?: React.ReactNode;
  }) {
    return (
      <View style={styles.card}>
        <Text style={styles.titulo}>{titulo}</Text>

        <TouchableOpacity
          style={styles.box}
          onPress={() => {
            if (docs[tipo]) {
              setModalImagem(docs[tipo]);
            } else {
              setModalOpcao(tipo);
            }
          }}
        >
          {docs[tipo] ? (
            <Image source={{ uri: docs[tipo]! }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="camera" size={40} color="#1e3a8a" />
              <Text style={styles.text}>Adicionar</Text>
            </View>
          )}
        </TouchableOpacity>

        {docs[tipo] && (
          <TouchableOpacity
            style={styles.remove}
            onPress={() => removerFoto(tipo)}
          >
            <Text style={styles.removeText}>Remover foto</Text>
          </TouchableOpacity>
        )}

        {children}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: "Carteira do Caminhoneiro",
          headerStyle: { backgroundColor: "#1e3a8a" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "bold" },
        }}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <Card titulo="ANTT" tipo="antt">
          <View style={styles.dadosContainer}>
            <View style={styles.dadosHeader}>
              <Text style={styles.dadosTitulo}>Registros RNTRC</Text>
              <TouchableOpacity
                style={styles.btnAdicionarDados}
                onPress={abrirModalNovoAntt}
              >
                <Text style={styles.btnAdicionarDadosTexto}>+ Cadastrar</Text>
              </TouchableOpacity>
            </View>

            {carregandoAntts ? (
              <ActivityIndicator color="#fff" style={{ marginVertical: 12 }} />
            ) : antts.length === 0 ? (
              <Text style={styles.dadosVazio}>
                Nenhum registro de ANTT cadastrado.
              </Text>
            ) : (
              antts.map((item) => (
                <View key={item.uuid} style={styles.registroItem}>
                  <View style={styles.registroTopo}>
                    <Text style={styles.registroRntrc}>
                      RNTRC: {item.numeroRntrc}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        item.status?.toLowerCase() === "ativo"
                          ? styles.statusAtivo
                          : styles.statusInativo,
                      ]}
                    >
                      <Text style={styles.statusTexto}>{item.status}</Text>
                    </View>
                  </View>

                  <Text style={styles.registroInfo}>
                    Categoria: {item.categoria}
                  </Text>
                  <Text style={styles.registroInfo}>
                    Validade: {formatarDataBR(item.dataValidade)}
                  </Text>

                  <View style={styles.registroAcoes}>
                    <TouchableOpacity
                      style={styles.btnEditar}
                      onPress={() => abrirModalEditarAntt(item)}
                    >
                      <Text style={styles.btnAcaoTexto}>Editar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.btnExcluir,
                        deletandoUuid === item.uuid && styles.btnDesabilitado,
                      ]}
                      disabled={deletandoUuid === item.uuid}
                      onPress={() => confirmarExclusaoAntt(item)}
                    >
                      <Text style={styles.btnAcaoTexto}>
                        {deletandoUuid === item.uuid ? "..." : "Excluir"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        </Card>

        <Card titulo="CNH" tipo="cnh">
          <View style={styles.dadosContainer}>
            <View style={styles.dadosHeader}>
              <Text style={styles.dadosTitulo}>Registros da CNH</Text>
              <TouchableOpacity
                style={styles.btnAdicionarDados}
                onPress={abrirModalNovaCnh}
              >
                <Text style={styles.btnAdicionarDadosTexto}>+ Cadastrar</Text>
              </TouchableOpacity>
            </View>

            {carregandoCnhs ? (
              <ActivityIndicator color="#fff" style={{ marginVertical: 12 }} />
            ) : cnhs.length === 0 ? (
              <Text style={styles.dadosVazio}>
                Nenhum registro de CNH cadastrado.
              </Text>
            ) : (
              cnhs.map((item) => (
                <View key={item.uuid} style={styles.registroItem}>
                  <View style={styles.registroTopo}>
                    <Text style={styles.registroRntrc}>
                      Registro: {item.numeroRegistro}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        estiloBadgeVerificacao(item.statusVerificacao),
                      ]}
                    >
                      <Text style={styles.statusTexto}>
                        {item.statusVerificacao}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.registroInfo}>
                    Categoria: {item.categoria}
                  </Text>
                  <Text style={styles.registroInfo}>
                    Emissão: {formatarDataBR(item.dataEmissao)}
                  </Text>
                  <Text style={styles.registroInfo}>
                    Validade: {formatarDataBR(item.dataValidade)}
                  </Text>

                  <View style={styles.registroAcoes}>
                    <TouchableOpacity
                      style={styles.btnEditar}
                      onPress={() => abrirModalEditarCnh(item)}
                    >
                      <Text style={styles.btnAcaoTexto}>Editar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.btnExcluir,
                        deletandoCnhUuid === item.uuid &&
                          styles.btnDesabilitado,
                      ]}
                      disabled={deletandoCnhUuid === item.uuid}
                      onPress={() => confirmarExclusaoCnh(item)}
                    >
                      <Text style={styles.btnAcaoTexto}>
                        {deletandoCnhUuid === item.uuid ? "..." : "Excluir"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        </Card>

        <Card titulo="Documento do Veículo" tipo="veiculo">
          <View style={styles.dadosContainer}>
            <View style={styles.dadosHeader}>
              <Text style={styles.dadosTitulo}>Veículos e CRLV</Text>
              <TouchableOpacity
                style={styles.btnAdicionarDados}
                onPress={abrirModalNovoVeiculo}
              >
                <Text style={styles.btnAdicionarDadosTexto}>+ Veículo</Text>
              </TouchableOpacity>
            </View>

            {carregandoVeiculos ? (
              <ActivityIndicator color="#fff" style={{ marginVertical: 12 }} />
            ) : veiculos.length === 0 ? (
              <Text style={styles.dadosVazio}>
                Nenhum veículo cadastrado. Cadastre um veículo para adicionar
                documentos.
              </Text>
            ) : (
              veiculos.map((veiculo) => {
                const docsDoVeiculo = documentosPorVeiculo[veiculo.uuid] || [];

                return (
                  <View key={veiculo.uuid} style={styles.registroItem}>
                    <View style={styles.registroTopo}>
                      <Text style={styles.registroRntrc}>
                        Placa: {veiculo.placa}
                      </Text>
                      {veiculo.anoFabricacao && (
                        <Text style={styles.veiculoAno}>
                          Ano: {veiculo.anoFabricacao}
                        </Text>
                      )}
                    </View>

                    <Text style={styles.registroInfo}>
                      RENAVAM: {veiculo.renavam}
                    </Text>
                    {veiculo.modelo ? (
                      <Text style={styles.registroInfo}>
                        Modelo: {veiculo.modelo}
                      </Text>
                    ) : null}

                    <View style={styles.registroAcoes}>
                      <TouchableOpacity
                        style={styles.btnEditar}
                        onPress={() => abrirModalEditarVeiculo(veiculo)}
                      >
                        <Text style={styles.btnAcaoTexto}>Editar</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.btnExcluir,
                          deletandoVeiculoUuid === veiculo.uuid &&
                            styles.btnDesabilitado,
                        ]}
                        disabled={deletandoVeiculoUuid === veiculo.uuid}
                        onPress={() => confirmarExclusaoVeiculo(veiculo)}
                      >
                        <Text style={styles.btnAcaoTexto}>
                          {deletandoVeiculoUuid === veiculo.uuid
                            ? "..."
                            : "Excluir"}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Subseção de Documentos (CRLV) do Veículo */}
                    <View style={styles.subSecaoDocs}>
                      <View style={styles.subSecaoHeader}>
                        <Text style={styles.subSecaoTitulo}>
                          Documentos (CRLV)
                        </Text>
                        <TouchableOpacity
                          style={styles.btnAddDocMenor}
                          onPress={() => abrirModalNovoDocVeiculo(veiculo)}
                        >
                          <Text style={styles.btnAddDocMenorTexto}>
                            + Documento
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {docsDoVeiculo.length === 0 ? (
                        <Text style={styles.subSecaoVazio}>
                          Nenhum documento cadastrado para este veículo.
                        </Text>
                      ) : (
                        docsDoVeiculo.map((doc) => (
                          <View key={doc.uuid} style={styles.docVeiculoItem}>
                            <View style={styles.registroTopo}>
                              <Text style={styles.docVeiculoAno}>
                                Exercício: {doc.anoExercicio}
                              </Text>
                              <View
                                style={[
                                  styles.statusBadge,
                                  estiloBadgeVerificacao(doc.statusVerificacao),
                                ]}
                              >
                                <Text style={styles.statusTexto}>
                                  {doc.statusVerificacao}
                                </Text>
                              </View>
                            </View>

                            <View style={styles.registroAcoes}>
                              <TouchableOpacity
                                style={styles.btnEditar}
                                onPress={() =>
                                  abrirModalEditarDocVeiculo(veiculo, doc)
                                }
                              >
                                <Text style={styles.btnAcaoTexto}>Editar</Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={[
                                  styles.btnExcluir,
                                  deletandoDocVeiculoUuid === doc.uuid &&
                                    styles.btnDesabilitado,
                                ]}
                                disabled={deletandoDocVeiculoUuid === doc.uuid}
                                onPress={() =>
                                  confirmarExclusaoDocVeiculo(veiculo, doc)
                                }
                              >
                                <Text style={styles.btnAcaoTexto}>
                                  {deletandoDocVeiculoUuid === doc.uuid
                                    ? "..."
                                    : "Excluir"}
                                </Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </Card>

        <Card titulo="Seguro" tipo="seguro">
          <View style={styles.dadosContainer}>
            <View style={styles.dadosHeader}>
              <Text style={styles.dadosTitulo}>Apólices por Veículo</Text>
            </View>

            {carregandoVeiculos ? (
              <ActivityIndicator color="#fff" style={{ marginVertical: 12 }} />
            ) : veiculos.length === 0 ? (
              <Text style={styles.dadosVazio}>
                Cadastre um veículo acima para adicionar apólices de seguro.
              </Text>
            ) : (
              veiculos.map((veiculo) => {
                const segurosDoVeiculo = segurosPorVeiculo[veiculo.uuid] || [];

                return (
                  <View key={veiculo.uuid} style={styles.registroItem}>
                    <View style={styles.subSecaoHeader}>
                      <View>
                        <Text style={styles.registroRntrc}>
                          Placa: {veiculo.placa}
                        </Text>
                        {veiculo.modelo ? (
                          <Text style={styles.registroInfo}>
                            {veiculo.modelo}
                          </Text>
                        ) : null}
                      </View>

                      <TouchableOpacity
                        style={styles.btnAdicionarDados}
                        onPress={() => abrirModalNovoSeguro(veiculo)}
                      >
                        <Text style={styles.btnAdicionarDadosTexto}>
                          + Seguro
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {segurosDoVeiculo.length === 0 ? (
                      <Text style={styles.subSecaoVazio}>
                        Nenhum seguro cadastrado para este veículo.
                      </Text>
                    ) : (
                      segurosDoVeiculo.map((seguro) => (
                        <View key={seguro.uuid} style={styles.docVeiculoItem}>
                          <View style={styles.registroTopo}>
                            <Text style={styles.docVeiculoAno}>
                              {seguro.nomeSeguradora}
                            </Text>
                            <View
                              style={[
                                styles.statusBadge,
                                estiloBadgeVerificacao(
                                  seguro.statusVerificacao
                                ),
                              ]}
                            >
                              <Text style={styles.statusTexto}>
                                {seguro.statusVerificacao}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.registroInfo}>
                            Apólice: {seguro.numeroApolice}
                          </Text>
                          <Text style={styles.registroInfo}>
                            Vigência: {formatarDataBR(seguro.dataInicioVigencia)}{" "}
                            até {formatarDataBR(seguro.dataFimVigencia)}
                          </Text>

                          <View style={styles.registroAcoes}>
                            <TouchableOpacity
                              style={styles.btnEditar}
                              onPress={() =>
                                abrirModalEditarSeguro(veiculo, seguro)
                              }
                            >
                              <Text style={styles.btnAcaoTexto}>Editar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={[
                                styles.btnExcluir,
                                deletandoSeguroUuid === seguro.uuid &&
                                  styles.btnDesabilitado,
                              ]}
                              disabled={deletandoSeguroUuid === seguro.uuid}
                              onPress={() =>
                                confirmarExclusaoSeguro(veiculo, seguro)
                              }
                            >
                              <Text style={styles.btnAcaoTexto}>
                                {deletandoSeguroUuid === seguro.uuid
                                  ? "..."
                                  : "Excluir"}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                );
              })
            )}
          </View>
        </Card>
      </ScrollView>

      {/* Modal de visualização da imagem */}
      <Modal visible={modalImagem !== null} transparent animationType="fade">
        <View style={styles.modalFundo}>
          <TouchableOpacity
            style={styles.fechar}
            onPress={() => setModalImagem(null)}
          >
            <Ionicons name="close" size={30} color="#fff" />
          </TouchableOpacity>

          {modalImagem && (
            <Image source={{ uri: modalImagem }} style={styles.imagemFull} />
          )}
        </View>
      </Modal>

      {/* Modal de escolha Câmera / Galeria */}
      <Modal visible={modalOpcao !== null} transparent animationType="slide">
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitulo}>Selecionar imagem</Text>

            <TouchableOpacity
              style={styles.opcao}
              onPress={() => camera(modalOpcao!)}
            >
              <Ionicons name="camera" size={24} color="#1e3a8a" />
              <Text style={styles.opcaoText}>Câmera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.opcao}
              onPress={() => galeria(modalOpcao!)}
            >
              <Ionicons name="image" size={24} color="#1e3a8a" />
              <Text style={styles.opcaoText}>Galeria</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelar}
              onPress={() => setModalOpcao(null)}
            >
              <Text style={styles.cancelarText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal de Cadastro / Edição da ANTT */}
      <Modal
        visible={modalAnttAberto}
        transparent
        animationType="slide"
        onRequestClose={() => setModalAnttAberto(false)}
      >
        <View style={styles.modalFundoForm}>
          <View style={styles.modalFormBox}>
            <Text style={styles.modalTitulo}>
              {editandoUuid ? "Editar ANTT" : "Cadastrar ANTT"}
            </Text>

            <Text style={styles.formLabel}>Número RNTRC</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 12345678"
              placeholderTextColor="#777"
              value={numeroRntrc}
              onChangeText={setNumeroRntrc}
              maxLength={20}
            />

            <Text style={styles.formLabel}>Categoria</Text>
            <View style={styles.chipsRow}>
              {CATEGORIAS_ANTT.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    categoria === cat && styles.chipSelecionado,
                  ]}
                  onPress={() => setCategoria(cat)}
                >
                  <Text
                    style={[
                      styles.chipTexto,
                      categoria === cat && styles.chipTextoSelecionado,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: TAC, ETC ou CTC"
              placeholderTextColor="#777"
              value={categoria}
              onChangeText={setCategoria}
              maxLength={20}
            />

            <Text style={styles.formLabel}>Data de validade (DD/MM/AAAA)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 31/12/2027"
              placeholderTextColor="#777"
              keyboardType="numeric"
              value={dataValidade}
              onChangeText={(text) => setDataValidade(aplicarMascaraData(text))}
              maxLength={10}
            />

            {editandoUuid && (
              <>
                <Text style={styles.formLabel}>Status</Text>
                <View style={styles.chipsRow}>
                  {STATUS_ANTT.map((st) => (
                    <TouchableOpacity
                      key={st}
                      style={[
                        styles.chip,
                        status === st && styles.chipSelecionado,
                      ]}
                      onPress={() => setStatus(st)}
                    >
                      <Text
                        style={[
                          styles.chipTexto,
                          status === st && styles.chipTextoSelecionado,
                        ]}
                      >
                        {st}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <View style={styles.formBotoes}>
              <TouchableOpacity
                style={[styles.btnFormCancelar]}
                disabled={salvandoAntt}
                onPress={() => setModalAnttAberto(false)}
              >
                <Text style={styles.cancelarText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btnFormSalvar,
                  salvandoAntt && styles.btnDesabilitado,
                ]}
                disabled={salvandoAntt}
                onPress={salvarAntt}
              >
                <Text style={styles.cancelarText}>
                  {salvandoAntt ? "Salvando..." : "Salvar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Cadastro / Edição da CNH */}
      <Modal
        visible={modalCnhAberto}
        transparent
        animationType="slide"
        onRequestClose={() => setModalCnhAberto(false)}
      >
        <View style={styles.modalFundoForm}>
          <View style={styles.modalFormBox}>
            <Text style={styles.modalTitulo}>
              {editandoCnhUuid ? "Editar CNH" : "Cadastrar CNH"}
            </Text>

            <Text style={styles.formLabel}>Número de registro</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 01234567890"
              placeholderTextColor="#777"
              value={numeroRegistroCnh}
              onChangeText={setNumeroRegistroCnh}
              maxLength={20}
            />

            <Text style={styles.formLabel}>Categoria</Text>
            <View style={styles.chipsRow}>
              {CATEGORIAS_CNH.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    categoriaCnh.toUpperCase() === cat &&
                      styles.chipSelecionado,
                  ]}
                  onPress={() => setCategoriaCnh(cat)}
                >
                  <Text
                    style={[
                      styles.chipTexto,
                      categoriaCnh.toUpperCase() === cat &&
                        styles.chipTextoSelecionado,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: C, D, E, AE"
              placeholderTextColor="#777"
              autoCapitalize="characters"
              value={categoriaCnh}
              onChangeText={setCategoriaCnh}
              maxLength={5}
            />

            <Text style={styles.formLabel}>Data de emissão (DD/MM/AAAA)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 10/05/2022"
              placeholderTextColor="#777"
              keyboardType="numeric"
              value={dataEmissaoCnh}
              onChangeText={(text) =>
                setDataEmissaoCnh(aplicarMascaraData(text))
              }
              maxLength={10}
            />

            <Text style={styles.formLabel}>Data de validade (DD/MM/AAAA)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 10/05/2032"
              placeholderTextColor="#777"
              keyboardType="numeric"
              value={dataValidadeCnh}
              onChangeText={(text) =>
                setDataValidadeCnh(aplicarMascaraData(text))
              }
              maxLength={10}
            />

            <View style={styles.formBotoes}>
              <TouchableOpacity
                style={styles.btnFormCancelar}
                disabled={salvandoCnh}
                onPress={() => setModalCnhAberto(false)}
              >
                <Text style={styles.cancelarText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btnFormSalvar,
                  salvandoCnh && styles.btnDesabilitado,
                ]}
                disabled={salvandoCnh}
                onPress={salvarCnh}
              >
                <Text style={styles.cancelarText}>
                  {salvandoCnh ? "Salvando..." : "Salvar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Cadastro / Edição de Veículo */}
      <Modal
        visible={modalVeiculoAberto}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVeiculoAberto(false)}
      >
        <View style={styles.modalFundoForm}>
          <View style={styles.modalFormBox}>
            <Text style={styles.modalTitulo}>
              {editandoVeiculoUuid ? "Editar Veículo" : "Cadastrar Veículo"}
            </Text>

            <Text style={styles.formLabel}>Placa</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: ABC1D23 ou ABC-1234"
              placeholderTextColor="#777"
              autoCapitalize="characters"
              value={placaVeiculo}
              onChangeText={setPlacaVeiculo}
              maxLength={8}
            />

            <Text style={styles.formLabel}>RENAVAM (9 a 11 números)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 12345678901"
              placeholderTextColor="#777"
              keyboardType="numeric"
              value={renavamVeiculo}
              onChangeText={(text) =>
                setRenavamVeiculo(text.replace(/\D/g, ""))
              }
              maxLength={11}
            />

            <Text style={styles.formLabel}>Modelo (opcional)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: Volvo FH 540"
              placeholderTextColor="#777"
              value={modeloVeiculo}
              onChangeText={setModeloVeiculo}
              maxLength={100}
            />

            <Text style={styles.formLabel}>Ano de fabricação (opcional)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 2022"
              placeholderTextColor="#777"
              keyboardType="numeric"
              value={anoFabricacaoVeiculo}
              onChangeText={(text) =>
                setAnoFabricacaoVeiculo(text.replace(/\D/g, ""))
              }
              maxLength={4}
            />

            <View style={styles.formBotoes}>
              <TouchableOpacity
                style={styles.btnFormCancelar}
                disabled={salvandoVeiculo}
                onPress={() => setModalVeiculoAberto(false)}
              >
                <Text style={styles.cancelarText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btnFormSalvar,
                  salvandoVeiculo && styles.btnDesabilitado,
                ]}
                disabled={salvandoVeiculo}
                onPress={salvarVeiculo}
              >
                <Text style={styles.cancelarText}>
                  {salvandoVeiculo ? "Salvando..." : "Salvar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Cadastro / Edição de Documento do Veículo */}
      <Modal
        visible={modalDocVeiculoAberto}
        transparent
        animationType="slide"
        onRequestClose={() => setModalDocVeiculoAberto(false)}
      >
        <View style={styles.modalFundoForm}>
          <View style={styles.modalFormBox}>
            <Text style={styles.modalTitulo}>
              {editandoDocVeiculoUuid
                ? "Editar Documento (CRLV)"
                : "Cadastrar Documento (CRLV)"}
            </Text>

            {veiculoDocSelecionado && (
              <Text style={styles.modalSubtitulo}>
                Veículo: {veiculoDocSelecionado.placa}
                {veiculoDocSelecionado.modelo
                  ? ` - ${veiculoDocSelecionado.modelo}`
                  : ""}
              </Text>
            )}

            <Text style={styles.formLabel}>Ano de exercício</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 2026"
              placeholderTextColor="#777"
              keyboardType="numeric"
              value={anoExercicioDoc}
              onChangeText={(text) =>
                setAnoExercicioDoc(text.replace(/\D/g, ""))
              }
              maxLength={4}
            />

            <View style={styles.formBotoes}>
              <TouchableOpacity
                style={styles.btnFormCancelar}
                disabled={salvandoDocVeiculo}
                onPress={() => setModalDocVeiculoAberto(false)}
              >
                <Text style={styles.cancelarText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btnFormSalvar,
                  salvandoDocVeiculo && styles.btnDesabilitado,
                ]}
                disabled={salvandoDocVeiculo}
                onPress={salvarDocVeiculo}
              >
                <Text style={styles.cancelarText}>
                  {salvandoDocVeiculo ? "Salvando..." : "Salvar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Cadastro / Edição de Seguro do Veículo */}
      <Modal
        visible={modalSeguroAberto}
        transparent
        animationType="slide"
        onRequestClose={() => setModalSeguroAberto(false)}
      >
        <View style={styles.modalFundoForm}>
          <View style={styles.modalFormBox}>
            <Text style={styles.modalTitulo}>
              {editandoSeguroUuid ? "Editar Seguro" : "Cadastrar Seguro"}
            </Text>

            {veiculoSeguroSelecionado && (
              <Text style={styles.modalSubtitulo}>
                Veículo: {veiculoSeguroSelecionado.placa}
                {veiculoSeguroSelecionado.modelo
                  ? ` - ${veiculoSeguroSelecionado.modelo}`
                  : ""}
              </Text>
            )}

            <Text style={styles.formLabel}>Seguradora</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: Porto Seguro"
              placeholderTextColor="#777"
              value={nomeSeguradora}
              onChangeText={setNomeSeguradora}
              maxLength={100}
            />

            <Text style={styles.formLabel}>Número da apólice</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 0123456789"
              placeholderTextColor="#777"
              value={numeroApolice}
              onChangeText={setNumeroApolice}
              maxLength={50}
            />

            <Text style={styles.formLabel}>
              Início da vigência (DD/MM/AAAA)
            </Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 01/01/2026"
              placeholderTextColor="#777"
              keyboardType="numeric"
              value={dataInicioVigencia}
              onChangeText={(text) =>
                setDataInicioVigencia(aplicarMascaraData(text))
              }
              maxLength={10}
            />

            <Text style={styles.formLabel}>Fim da vigência (DD/MM/AAAA)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Ex: 01/01/2027"
              placeholderTextColor="#777"
              keyboardType="numeric"
              value={dataFimVigencia}
              onChangeText={(text) =>
                setDataFimVigencia(aplicarMascaraData(text))
              }
              maxLength={10}
            />

            <View style={styles.formBotoes}>
              <TouchableOpacity
                style={styles.btnFormCancelar}
                disabled={salvandoSeguro}
                onPress={() => setModalSeguroAberto(false)}
              >
                <Text style={styles.cancelarText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btnFormSalvar,
                  salvandoSeguro && styles.btnDesabilitado,
                ]}
                disabled={salvandoSeguro}
                onPress={salvarSeguro}
              >
                <Text style={styles.cancelarText}>
                  {salvandoSeguro ? "Salvando..." : "Salvar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    backgroundColor: "#e3f2fd",
    flexGrow: 1,
  },
  card: {
    backgroundColor: "#1e3a8a",
    borderRadius: 15,
    padding: 12,
    marginBottom: 15,
    elevation: 6,
  },
  titulo: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 8,
    color: "#fff",
  },
  box: {
    height: width * 0.4,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholder: {
    alignItems: "center",
  },
  text: {
    marginTop: 5,
    color: "#1e3a8a",
    fontWeight: "bold",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  remove: {
    marginTop: 8,
    backgroundColor: "#dc2626",
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  removeText: {
    color: "#fff",
    fontWeight: "bold",
  },
  dadosContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    paddingTop: 10,
  },
  dadosHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  dadosTitulo: {
    color: "#bfdbfe",
    fontWeight: "bold",
    fontSize: 14,
  },
  btnAdicionarDados: {
    backgroundColor: "#16a34a",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  btnAdicionarDadosTexto: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 13,
  },
  dadosVazio: {
    color: "#dbeafe",
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 8,
  },
  registroItem: {
    backgroundColor: "#0f172a",
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
  },
  registroTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  registroRntrc: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  veiculoAno: {
    color: "#93c5fd",
    fontWeight: "bold",
    fontSize: 13,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusAtivo: {
    backgroundColor: "#16a34a",
  },
  statusInativo: {
    backgroundColor: "#d97706",
  },
  statusRejeitado: {
    backgroundColor: "#dc2626",
  },
  statusTexto: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
  registroInfo: {
    color: "#cbd5e1",
    fontSize: 13,
    marginTop: 2,
  },
  registroAcoes: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 10,
  },
  subSecaoDocs: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
    paddingTop: 10,
  },
  subSecaoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  subSecaoTitulo: {
    color: "#93c5fd",
    fontWeight: "bold",
    fontSize: 13,
  },
  btnAddDocMenor: {
    backgroundColor: "#0284c7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  btnAddDocMenorTexto: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  subSecaoVazio: {
    color: "#94a3b8",
    fontSize: 12,
    fontStyle: "italic",
    paddingVertical: 4,
  },
  docVeiculoItem: {
    backgroundColor: "#1e293b",
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
  },
  docVeiculoAno: {
    color: "#f8fafc",
    fontWeight: "bold",
    fontSize: 14,
  },
  btnEditar: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnExcluir: {
    backgroundColor: "#dc2626",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnAcaoTexto: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  btnDesabilitado: {
    opacity: 0.6,
  },
  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalFundoForm: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  imagemFull: {
    width: "95%",
    height: "80%",
    resizeMode: "contain",
  },
  fechar: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
  },
  modalBox: {
    backgroundColor: "#fff",
    width: "80%",
    borderRadius: 15,
    padding: 20,
  },
  modalFormBox: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#1e3a8a",
  },
  modalSubtitulo: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#475569",
    textAlign: "center",
    marginBottom: 10,
  },
  opcao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  opcaoText: {
    fontSize: 16,
  },
  cancelar: {
    marginTop: 10,
    backgroundColor: "#dc2626",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelarText: {
    color: "#fff",
    fontWeight: "bold",
  },
  formLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1e3a8a",
    marginBottom: 5,
    marginTop: 6,
  },
  formInput: {
    backgroundColor: "#f1f5f9",
    color: "#000",
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#e2e8f0",
  },
  chipSelecionado: {
    backgroundColor: "#1e3a8a",
  },
  chipTexto: {
    color: "#1e293b",
    fontWeight: "bold",
    fontSize: 12,
  },
  chipTextoSelecionado: {
    color: "#fff",
  },
  formBotoes: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  btnFormCancelar: {
    flex: 1,
    backgroundColor: "#64748b",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  btnFormSalvar: {
    flex: 1,
    backgroundColor: "#16a34a",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
});