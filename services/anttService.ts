import { api } from "./api"; 

export type AnttRequest = {
  numeroRntrc: string;
  categoria: string;
  dataValidade: string; // YYYY-MM-DD
  status?: string; // usado apenas na atualização (PUT)
};

export type AnttResponse = {
  uuid: string;
  numeroRntrc: string;
  categoria: string;
  dataValidade: string; // YYYY-MM-DD
  status: string;
  urlArquivo: string | null;
};

export async function listarAntts(): Promise<AnttResponse[]> {
  const { data } = await api.get<AnttResponse[]>("/antt");
  return data;
}

export async function buscarAntt(uuid: string): Promise<AnttResponse> {
  const { data } = await api.get<AnttResponse>(`/antt/${uuid}`);
  return data;
}

export async function criarAntt(payload: AnttRequest): Promise<AnttResponse> {
  const { data } = await api.post<AnttResponse>("/antt", payload);
  return data;
}

export async function atualizarAntt(
  uuid: string,
  payload: AnttRequest
): Promise<AnttResponse> {
  const { data } = await api.put<AnttResponse>(`/antt/${uuid}`, payload);
  return data;
}

export async function deletarAntt(uuid: string): Promise<void> {
  await api.delete(`/antt/${uuid}`);
}