import { api}  from "./api"; 

export type CalculoCombustivelRequest = {
  enderecoOrigem?: string | null;
  enderecoDestino?: string | null;
  latitudeOrigem?: number | null;
  longitudeOrigem?: number | null;
  latitudeDestino?: number | null;
  longitudeDestino?: number | null;
  distanciaKm: number;
  consumoMedio: number;
  precoLitro: number;
};

export type CalculoCombustivelResponse = {
  uuid: string;
  dataCalculo: string;
  enderecoOrigem: string | null;
  enderecoDestino: string | null;
  latitudeOrigem: number | null;
  longitudeOrigem: number | null;
  latitudeDestino: number | null;
  longitudeDestino: number | null;
  distanciaKm: number;
  consumoMedio: number;
  precoLitro: number;
  litrosEstimados: number;
  custoEstimado: number;
};

export async function listarCalculosCombustivel(): Promise<
  CalculoCombustivelResponse[]
> {
  const { data } = await api.get<CalculoCombustivelResponse[]>("/combustivel");
  return data;
}

export async function buscarCalculoCombustivel(
  uuid: string
): Promise<CalculoCombustivelResponse> {
  const { data } = await api.get<CalculoCombustivelResponse>(
    `/combustivel/${uuid}`
  );
  return data;
}

export async function criarCalculoCombustivel(
  payload: CalculoCombustivelRequest
): Promise<CalculoCombustivelResponse> {
  const { data } = await api.post<CalculoCombustivelResponse>(
    "/combustivel",
    payload
  );
  return data;
}

export async function deletarCalculoCombustivel(uuid: string): Promise<void> {
  await api.delete(`/combustivel/${uuid}`);
}