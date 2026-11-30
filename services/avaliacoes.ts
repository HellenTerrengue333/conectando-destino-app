import { api } from "./api";

export type Avaliacao = {
  uuid: string;
  nota: number;
  comentario: string | null;
  dataAvaliacao: string;
  autor: string;
  minha: boolean;
  estabelecimentoUuid: string;
  nomeEstabelecimento: string;
};

export type SalvarAvaliacaoPayload = {
  nota: number;
  comentario?: string;
};

export async function listarAvaliacoesEstabelecimento(
  estabelecimentoUuid: string
): Promise<Avaliacao[]> {
  const { data } = await api.get<Avaliacao[]>(
    `/estabelecimentos/${estabelecimentoUuid}/avaliacoes`
  );
  return Array.isArray(data) ? data : [];
}

export async function salvarMinhaAvaliacao(
  estabelecimentoUuid: string,
  payload: SalvarAvaliacaoPayload
): Promise<Avaliacao> {
  const { data } = await api.put<Avaliacao>(
    `/estabelecimentos/${estabelecimentoUuid}/avaliacoes/minha`,
    payload
  );
  return data;
}

export async function excluirMinhaAvaliacao(
  estabelecimentoUuid: string
): Promise<void> {
  await api.delete(`/estabelecimentos/${estabelecimentoUuid}/avaliacoes/minha`);
}

export async function listarMinhasAvaliacoes(): Promise<Avaliacao[]> {
  const { data } = await api.get<Avaliacao[]>("/avaliacoes/minhas");
  return Array.isArray(data) ? data : [];
}