import { api } from "./api";

export type VeiculoRequest = {
  placa: string;
  renavam: string;
  modelo?: string | null;
  anoFabricacao?: number | null;
};

export type VeiculoResponse = {
  uuid: string;
  placa: string;
  renavam: string;
  modelo: string | null;
  anoFabricacao: number | null;
};

export async function listarVeiculos(): Promise<VeiculoResponse[]> {
  const { data } = await api.get<VeiculoResponse[]>("/veiculos");
  return data;
}

export async function buscarVeiculo(uuid: string): Promise<VeiculoResponse> {
  const { data } = await api.get<VeiculoResponse>(`/veiculos/${uuid}`);
  return data;
}

export async function criarVeiculo(
  payload: VeiculoRequest
): Promise<VeiculoResponse> {
  const { data } = await api.post<VeiculoResponse>("/veiculos", payload);
  return data;
}

export async function atualizarVeiculo(
  uuid: string,
  payload: VeiculoRequest
): Promise<VeiculoResponse> {
  const { data } = await api.put<VeiculoResponse>(`/veiculos/${uuid}`, payload);
  return data;
}

export async function deletarVeiculo(uuid: string): Promise<void> {
  await api.delete(`/veiculos/${uuid}`);
}