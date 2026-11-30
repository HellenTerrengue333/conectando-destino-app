import { api } from "./api";

export interface MotoristaResponse {
  uuid: string;
  nomeCompleto: string;
  dataNascimento: string | null;
  cpf: string | null;
  email: string;
  telefone: string | null;
  fotoPerfil: string | null;
  perfilCompleto: boolean;
}

export interface MotoristaUpdatePayload {
  nomeCompleto?: string | null;
  dataNascimento?: string | null;
  cpf?: string | null;
  telefone?: string | null;
}

export async function buscarMeuPerfil(): Promise<MotoristaResponse> {
  const { data } = await api.get<MotoristaResponse>("/motoristas/me");
  return data;
}

export async function atualizarMeuPerfil(
  payload: MotoristaUpdatePayload
): Promise<MotoristaResponse> {
  const { data } = await api.put<MotoristaResponse>("/motoristas/me", payload);
  return data;
}