import { ImageSourcePropType } from "react-native";
import { api } from "./api";

export type HorarioEstabelecimento = {
  diaSemana: number;
  horaAbertura: string;
  horaFechamento: string;
};

export type FotoEstabelecimento = {
  url: string;
  ordem: number;
};

export type Estabelecimento = {
  uuid: string;
  nomeEstabelecimento: string;
  categoria: string;
  endereco: string;
  telefone: string;
  cidade?: string | null;
  uf?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  horarios: HorarioEstabelecimento[];
  fotos: FotoEstabelecimento[];
  notaMedia: number | null;
  totalAvaliacoes: number;
};

export type FiltrosEstabelecimento = {
  categoria?: string;
  busca?: string;
};

const DIAS_SEMANA: Record<number, string> = {
  0: "Dom",
  1: "Seg",
  2: "Ter",
  3: "Qua",
  4: "Qui",
  5: "Sex",
  6: "Sáb",
  7: "Dom",
};

const IMAGENS_LOCAIS: Record<string, ImageSourcePropType> = {
  "auto posto pororoca xix": require("../assets/images/pororoca.png"),
  "farmacia farma 1000": require("../assets/images/farma1000.png"),
  "farmacia preco popular": require("../assets/images/farmapp.png"),
  "mercediesel oficina mecanica md": require("../assets/images/mercediesel.png"),
  "posto morumbi": require("../assets/images/morumbi.png"),
  "posto de molas e escapamentos comboio": require("../assets/images/comboio.png"),
  "supermercado c.vale": require("../assets/images/cvale.png"),
  "supermercado amigao": require("../assets/images/amigao.png"),
  "auto eletrica pesadao acessorios": require("../assets/images/pesadao.png"),
  "borracharia froteira 24h": require("../assets/images/Bfronteira.png"),
  "borracharia 24h fronteira": require("../assets/images/Bfronteira.png"),
  "guri sorvetes": require("../assets/images/guriSorvete.png"),
  "the best acai": require("../assets/images/theBest.png"),
  "posto de molas navirai": require("../assets/images/molasNavirai.png"),
  "hospital municipal de navirai": require("../assets/images/santaCasa.png"),
  "hospital cassems navirai": require("../assets/images/hospitalCassems.png"),
  "policia rodoviaria federal": require("../assets/images/rodoviariaFederal.png"),
  "policia federal": require("../assets/images/federal.png"),
  "ccr navirai": require("../assets/images/CCR.png"),
  "12 batalhao de policia militar de navirai - ms": require("../assets/images/poliMilitar.png"),
  "policia civil-1 distrito policial de navirai": require("../assets/images/poliCivil.png"),
  "policia civil-delegacia regional": require("../assets/images/regionalCivil.png"),
  "policia civil-ms dam": require("../assets/images/DAM.png"),
  "drogaria fuzafarma": require("../assets/images/fuzaFarma.png"),
  "corpo de bombeiro": require("../assets/images/bombeiro.png"),
  "samu": require("../assets/images/Samu.png"),
  "lava-jato md": require("../assets/images/lavajatoMD.png"),
  "churrascaria gaucha navirai": require("../assets/images/churrascariaGaucha.png"),
  "hotel 2 gauchos": require("../assets/images/hotel2Gauchos.png"),
  "padaria brunella": require("../assets/images/Brunella.png"),
};

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/º/g, "")
    .toLowerCase()
    .trim();
}

export function obterImagemEstabelecimento(
  est: Pick<Estabelecimento, "nomeEstabelecimento" | "fotos">
): ImageSourcePropType {
  const fotoPrincipal = [...(est.fotos ?? [])]
    .sort((a, b) => a.ordem - b.ordem)
    .find((f) => f.url && f.url.startsWith("http"));

  if (fotoPrincipal) {
    return { uri: fotoPrincipal.url };
  }

  return (
    IMAGENS_LOCAIS[normalizar(est.nomeEstabelecimento)] ??
    require("../assets/images/pororoca.png")
  );
}

export function formatarHorarios(horarios?: HorarioEstabelecimento[]): string {
  if (!horarios || horarios.length === 0) return "Horário não informado";

  return horarios
    .map((h) => {
      const dia = DIAS_SEMANA[h.diaSemana] ?? `Dia ${h.diaSemana}`;
      const abre = h.horaAbertura.slice(0, 5);
      const fecha = h.horaFechamento.slice(0, 5);
      return `${dia}: ${abre} às ${fecha}`;
    })
    .join(" | ");
}

export async function listarEstabelecimentos(
  filtros?: FiltrosEstabelecimento
): Promise<Estabelecimento[]> {
  const params: Record<string, string> = {};
  if (filtros?.categoria) params.categoria = filtros.categoria;
  if (filtros?.busca) params.busca = filtros.busca;

  const { data } = await api.get<Estabelecimento[] | { content: Estabelecimento[] }>(
    "/estabelecimentos",
    { params }
  );

  return Array.isArray(data) ? data : data.content ?? [];
}

export async function buscarEstabelecimento(
  uuid: string
): Promise<Estabelecimento> {
  const { data } = await api.get<Estabelecimento>(`/estabelecimentos/${uuid}`);
  return data;
}