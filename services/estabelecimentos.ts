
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
  "auto posto morumbi": require("../assets/images/morumbi.png"),
  "posto morumbi": require("../assets/images/morumbi.png"),
  "posto de molas e escapamentos comboio": require("../assets/images/comboio.png"),
  "posto de molas navirai": require("../assets/images/molasNavirai.png"),
  "posto ipiranga": require("../assets/images/portalPosto.png"),
  "auto posto ipiranga": require("../assets/images/portalPosto.png"),

  "supermercado c.vale": require("../assets/images/cvale.png"),
  "amigao supermercados": require("../assets/images/amigao.png"),
  "supermercado amigao": require("../assets/images/amigao.png"),

  "auto eletrica pesadao acessorios": require("../assets/images/pesadao.png"),
  "mercediesel oficina mecanica md": require("../assets/images/mercediesel.png"),

  "auto mecanica pesados - auto socorro 24h": require("../assets/images/autoMecanicaPesados.png"),
  "auto mecanica pesados": require("../assets/images/autoMecanicaPesados.png"),
  "mecanica pesados": require("../assets/images/autoMecanicaPesados.png"),

  "prado diesel": require("../assets/images/pradoDiesel.png"),

  "borracharia froteira 24h": require("../assets/images/Bfronteira.png"),
  "borracharia 24h fronteira": require("../assets/images/Bfronteira.png"),
  "gvt pneus - navicap": require("../assets/images/gvtPneus.png"),
  "gvt pneus": require("../assets/images/gvtPneus.png"),
  "tf transportes e borracharia": require("../assets/images/tfBorracharia.png"),
  "tf transportes": require("../assets/images/tfBorracharia.png"),

  "farmacia farma 1000": require("../assets/images/farma1000.png"),
  "farmacia preco popular": require("../assets/images/farmapp.png"),
  "drogaria fuzafarma": require("../assets/images/fuzaFarma.png"),
  "fuza farma": require("../assets/images/fuzaFarma.png"),

  "drogarias ultra popular weimar": require("../assets/images/ultraPopularWeimar.png"),
  "drogarias ultra popular - weimar": require("../assets/images/ultraPopularWeimar.png"),
  "ultra popular weimar": require("../assets/images/ultraPopularWeimar.png"),

  "drogarias ultra popular campo grande": require("../assets/images/ultraPopularCampoGrande.png"),
  "drogarias ultra popular - campo grande": require("../assets/images/ultraPopularCampoGrande.png"),
  "ultra popular campo grande": require("../assets/images/ultraPopularCampoGrande.png"),

  "drogarias ultra popular amelia fukuda": require("../assets/images/ultraPopularAmeliaFukuda.png"),
  "drogarias ultra popular - amelia fukuda": require("../assets/images/ultraPopularAmeliaFukuda.png"),
  "ultra popular amelia fukuda": require("../assets/images/ultraPopularAmeliaFukuda.png"),

  "drogarias ultra popular": require("../assets/images/ultraPopularWeimar.png"),
  "drogarias ultra popular disk entrega": require("../assets/images/ultraPopularWeimar.png"),
  "drogarias ultra popular - disk entrega": require("../assets/images/ultraPopularWeimar.png"),

  "farmacia hiper popular": require("../assets/images/hiperPopular.png"),
  "hiper popular": require("../assets/images/hiperPopular.png"),

  "hospital municipal de navirai": require("../assets/images/santaCasa.png"),
  "hospital cassems": require("../assets/images/hospitalCassems.png"),
  "hospital cassems navirai": require("../assets/images/hospitalCassems.png"),

  "policia federal": require("../assets/images/federal.png"),
  "delegacia da policia federal": require("../assets/images/federal.png"),
  "delegacia federal": require("../assets/images/federal.png"),

  "policia rodoviaria federal": require("../assets/images/rodoviariaFederal.png"),
  "policia rodoviaria federal prf": require("../assets/images/rodoviariaFederal.png"),
  "prf": require("../assets/images/rodoviariaFederal.png"),

  "12 batalhao de policia militar de navirai - ms": require("../assets/images/poliMilitar.png"),
  "12 batalhao de policia militar de navirai ms": require("../assets/images/poliMilitar.png"),
  "policia militar": require("../assets/images/poliMilitar.png"),

  "policia civil-1 distrito policial de navirai": require("../assets/images/poliCivil.png"),
  "policia civil 1 distrito policial de navirai": require("../assets/images/poliCivil.png"),
  "policia civil": require("../assets/images/poliCivil.png"),

  "policia civil-delegacia regional": require("../assets/images/regionalCivil.png"),
  "policia civil delegacia regional": require("../assets/images/regionalCivil.png"),
  "delegacia regional de policia": require("../assets/images/regionalCivil.png"),
  "delegacia regional": require("../assets/images/regionalCivil.png"),

  "policia civil-ms dam": require("../assets/images/DAM.png"),
  "policia civil ms dam": require("../assets/images/DAM.png"),
  "delegacia de atendimento a mulher": require("../assets/images/DAM.png"),
  "delegacia da mulher": require("../assets/images/DAM.png"),

  "corpo de bombeiro": require("../assets/images/bombeiro.png"),
  "corpo de bombeiros": require("../assets/images/bombeiro.png"),
  "corpo de bombeiros militar": require("../assets/images/bombeiro.png"),
  "corpo de bombeiros militar de navirai": require("../assets/images/bombeiro.png"),
  "corpo de bombeiros de navirai": require("../assets/images/bombeiro.png"),
  "bombeiros": require("../assets/images/bombeiro.png"),
  "bombeiro": require("../assets/images/bombeiro.png"),

  "samu": require("../assets/images/Samu.png"),

  "ccr navirai": require("../assets/images/CCR.png"),
  "lava-jato md": require("../assets/images/lavajatoMD.png"),
  "churrascaria gaucha navirai": require("../assets/images/churrascariaGaucha.png"),
  "hotel 2 gauchos": require("../assets/images/hotel2Gauchos.png"),
  "padaria brunella": require("../assets/images/Brunella.png"),

  "pizzaria filadelfia": require("../assets/images/pizzariaFiladelfia.png"),
  "point pizzaria": require("../assets/images/pointPizzaria.png"),
  "master pizza delivery": require("../assets/images/masterPizza.png"),
  "pizzaria segredo da massa": require("../assets/images/segredoDaMassa.png"),
  "dia de pizza navirai": require("../assets/images/diaDePizza.png"),
  "nikos pizzaria e chopperia": require("../assets/images/nikosPizzaria.png"),
  "dorella pizzaria": require("../assets/images/dorellaPizzaria.png"),
  "araken choperia e pizzaria": require("../assets/images/arakenPizzaria.png"),
  "red steak burger e grill": require("../assets/images/redSteak.png"),
  "topo burger": require("../assets/images/topoBurger.png"),
  "juninho lanches": require("../assets/images/juninhoLanches.png"),
  "nando lanches": require("../assets/images/nandoLanches.png"),
  "piui lanches": require("../assets/images/piuiLanches.png"),
  "duu dog": require("../assets/images/duuDog.png"),
  "dog burger e cafe": require("../assets/images/dogBurger.png"),
  "xavier delivery": require("../assets/images/xavierDelivery.png"),
  "sushi da sonia": require("../assets/images/sushiDaSonia.png"),
  "zenki sushi - sushi in kasa": require("../assets/images/zenkiSushi.png"),
  "casarao oriental": require("../assets/images/casaraoOriental.png"),
  "tempero divino marmitaria": require("../assets/images/temperoDivino.png"),
  "bom prato restaurante e marmitaria": require("../assets/images/bomPrato.png"),
  "marmitaria da su": require("../assets/images/marmitariaDaSu.png"),
  "so gas lanches e marmitaria": require("../assets/images/soGas.png"),
  "fogao a lenha": require("../assets/images/fogaoALenha.png"),
  "restaurante aguia dourada": require("../assets/images/aguiaDourada.png"),
  "encontro dos amigos": require("../assets/images/encontroDosAmigos.png"),
  "sete sabores": require("../assets/images/seteSabores.png"),
  "sushi e delivery carioca san": require("../assets/images/cariocaSan.png"),
  "ki sabor delivery pizza cone": require("../assets/images/kiSabor.png"),
  "insanus burger": require("../assets/images/insanusBurger.png"),
  "navi lanchonete": require("../assets/images/naviLanchonete.png"),

  "auto posto antonini": require("../assets/images/postoAntonini.png"),
  "auto posto antonini ii": require("../assets/images/postoAntoniniII.png"),
  "auto posto navijato - mano": require("../assets/images/postoNaviJato.png"),
  "auto posto senna - mano": require("../assets/images/postoSenna.png"),
  "auto posto stefanello jr.": require("../assets/images/postoStefanello.png"),
  "portal auto posto": require("../assets/images/portalPosto.png"),
  "posto avenida": require("../assets/images/postoAvenida.png"),

  "atacado navirai": require("../assets/images/atacadoNavirai.png"),
  "mercado e acougue lola": require("../assets/images/mercadoLola.png"),
  "supermercados chama": require("../assets/images/supermercadoChama.png"),

  "celso lavador": require("../assets/images/celsoLavador.png"),

  "serve lar": require("../assets/images/serveLar.png"),
  "panificadora serve lar": require("../assets/images/serveLar.png"),
  "oficina do pao": require("../assets/images/oficinaDoPao.png"),
  "doce e pao": require("../assets/images/doceEPao.png"),
  "estacao do pao": require("../assets/images/estacaoDoPao.png"),
  "pao de ouro": require("../assets/images/paoDeOuro.png"),
  "panificadora amambai": require("../assets/images/panificadoraAmambai.png"),
  "casa do pao": require("../assets/images/casaDoPao.png"),

  "italia cremolatte": require("../assets/images/italiaCremolatte.png"),
  "the best acai": require("../assets/images/theBest.png"),
  "acai do gurizinho": require("../assets/images/acaiDoGurizinho.png"),
  "di matteo acai": require("../assets/images/diMatteoAcai.png"),
  "eskimo navirai": require("../assets/images/eskimo.png"),

  "base de atendimento motiva pantanal": require("../assets/images/motivaPantanal.png"),
};

const ESTABELECIMENTOS_OCULTOS = [
  "bem bom supermercado",
  "supermercado makino",
  "mercado pezao",
  "mercado tupi",
  "mercado lavirai",
  "supermercado santo antonio",
  "supermercado big lar",
  "baratao supermercado",
  "panificadora bom gosto",
  "bom gosto",
  "padaria avenida",
  "agua na boca",
  "ki pao",
  "pague menos",
  "restaurante do caminhoneiro",
  "restaurante caminhoneiro",
];

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/º/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

function estabelecimentoOculto(nome: string) {
  const nomeNormalizado = normalizar(nome);

  return ESTABELECIMENTOS_OCULTOS.some((oculto) =>
    nomeNormalizado.includes(normalizar(oculto))
  );
}

export function obterImagemEstabelecimento(
  est: Pick<Estabelecimento, "nomeEstabelecimento" | "fotos">
): ImageSourcePropType {
  const nome = normalizar(est.nomeEstabelecimento);

  if (
    nome.includes("corpo de bombeiro") ||
    nome.includes("bombeiros") ||
    nome === "bombeiro"
  ) {
    return require("../assets/images/bombeiro.png");
  }

  if (nome.includes("delegacia da mulher") || nome.includes("atendimento a mulher")) {
    return require("../assets/images/DAM.png");
  }

  if (nome.includes("delegacia regional")) {
    return require("../assets/images/regionalCivil.png");
  }

  if (nome.includes("mecanica pesados") || nome.includes("auto mecanica pesados")) {
    return require("../assets/images/autoMecanicaPesados.png");
  }

  if (nome.includes("prado diesel")) {
    return require("../assets/images/pradoDiesel.png");
  }

  if (nome.includes("gvt pneus")) {
    return require("../assets/images/gvtPneus.png");
  }

  if (nome.includes("tf transportes")) {
    return require("../assets/images/tfBorracharia.png");
  }

  if (nome.includes("serve lar")) {
    return require("../assets/images/serveLar.png");
  }

  if (nome.includes("fuza farma") || nome.includes("fuzafarma")) {
    return require("../assets/images/fuzaFarma.png");
  }

  if (nome.includes("ultra popular")) {
    if (nome.includes("amelia")) {
      return require("../assets/images/ultraPopularAmeliaFukuda.png");
    }

    if (nome.includes("campo grande")) {
      return require("../assets/images/ultraPopularCampoGrande.png");
    }

    if (nome.includes("weimar")) {
      return require("../assets/images/ultraPopularWeimar.png");
    }

    return require("../assets/images/ultraPopularWeimar.png");
  }

  if (nome.includes("hiper popular")) {
    return require("../assets/images/hiperPopular.png");
  }

  if (nome.includes("posto ipiranga")) {
    return require("../assets/images/portalPosto.png");
  }

  if (nome.includes("samu")) {
    return require("../assets/images/Samu.png");
  }

  if (
    nome.includes("policia rodoviaria federal") ||
    nome === "prf"
  ) {
    return require("../assets/images/rodoviariaFederal.png");
  }

  if (
    nome.includes("policia federal") ||
    nome.includes("delegacia federal")
  ) {
    return require("../assets/images/federal.png");
  }

  if (nome.includes("policia militar")) {
    return require("../assets/images/poliMilitar.png");
  }

  if (nome.includes("policia civil")) {
    return require("../assets/images/poliCivil.png");
  }

  const imagemLocal = IMAGENS_LOCAIS[nome];

  if (imagemLocal) {
    return imagemLocal;
  }

  const fotoPrincipal = [...(est.fotos ?? [])]
    .sort((a, b) => a.ordem - b.ordem)
    .find((f) => f.url && f.url.startsWith("http"));

  if (fotoPrincipal) {
    return { uri: fotoPrincipal.url };
  }

  return require("../assets/images/pororoca.png");
}

export function formatarHorarios(
  horarios?: HorarioEstabelecimento[]
): string {
  if (!horarios || horarios.length === 0) {
    return "Horário não informado";
  }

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

  const { data } = await api.get<
    Estabelecimento[] | { content: Estabelecimento[] }
  >("/estabelecimentos", { params });

  const estabelecimentos = Array.isArray(data)
    ? data
    : data.content ?? [];

  return estabelecimentos.filter(
    (estabelecimento) =>
      !estabelecimentoOculto(estabelecimento.nomeEstabelecimento)
  );
}

export async function buscarEstabelecimento(
  uuid: string
): Promise<Estabelecimento> {
  const { data } = await api.get<Estabelecimento>(
    `/estabelecimentos/${uuid}`
  );

  if (estabelecimentoOculto(data.nomeEstabelecimento)) {
    throw new Error("Estabelecimento não encontrado.");
  }

  return data;
}
