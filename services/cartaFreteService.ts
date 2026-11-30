import { api } from "./api";

export interface CartaFreteResponse {
  uuid: string;
  numeroContrato: string;
  nomeEmpresa: string;
  produtoTransportado: string;
  pesoCarga: number;
  valorFrete: number;
  dataEmissao: string; // YYYY-MM-DD
  statusPagamento: string;
  urlArquivo: string | null;
  statusVerificacao: string;
}

export interface CartaFreteRequest {
  numeroContrato: string;
  nomeEmpresa: string;
  produtoTransportado: string;
  pesoCarga: number;
  valorFrete: number;
  dataEmissao: string; // YYYY-MM-DD
  statusPagamento?: string | null;
}

export async function listarCartasFrete(): Promise<CartaFreteResponse[]> {
  const { data } = await api.get<CartaFreteResponse[]>("/cartas-frete");
  return data;
}

export async function criarCartaFrete(
  payload: CartaFreteRequest
): Promise<CartaFreteResponse> {
  const { data } = await api.post<CartaFreteResponse>("/cartas-frete", payload);
  return data;
}

export async function atualizarCartaFrete(
  uuid: string,
  payload: CartaFreteRequest
): Promise<CartaFreteResponse> {
  const { data } = await api.put<CartaFreteResponse>(
    `/cartas-frete/${uuid}`,
    payload
  );
  return data;
}

export async function deletarCartaFrete(uuid: string): Promise<void> {
  await api.delete(`/cartas-frete/${uuid}`);
}