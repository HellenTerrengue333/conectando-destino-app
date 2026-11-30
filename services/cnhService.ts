import { api } from "./api";

export type CnhRequest = {
  numeroRegistro: string;
  categoria: string;
  dataEmissao: string; // YYYY-MM-DD
  dataValidade: string; // YYYY-MM-DD
};

export type CnhResponse = {
  uuid: string;
  numeroRegistro: string;
  categoria: string;
  dataEmissao: string; // YYYY-MM-DD
  dataValidade: string; // YYYY-MM-DD
  urlArquivo: string | null;
  statusVerificacao: string;
};

export async function listarCnhs(): Promise<CnhResponse[]> {
  const { data } = await api.get<CnhResponse[]>("/cnh");
  return data;
}

export async function buscarCnh(uuid: string): Promise<CnhResponse> {
  const { data } = await api.get<CnhResponse>(`/cnh/${uuid}`);
  return data;
}

export async function criarCnh(payload: CnhRequest): Promise<CnhResponse> {
  const { data } = await api.post<CnhResponse>("/cnh", payload);
  return data;
}

export async function atualizarCnh(
  uuid: string,
  payload: CnhRequest
): Promise<CnhResponse> {
  const { data } = await api.put<CnhResponse>(`/cnh/${uuid}`, payload);
  return data;
}

export async function deletarCnh(uuid: string): Promise<void> {
  await api.delete(`/cnh/${uuid}`);
}