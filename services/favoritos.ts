import { api } from "./api";

export type FavoritoResponse = {
  estabelecimentoUuid: string;
  nomeEstabelecimento: string;
  categoria: string | null;
  dataFavoritado: string;
};

export async function listarUuidsFavoritos(): Promise<string[]> {
  const { data } = await api.get<FavoritoResponse[]>("/favoritos");
  if (!Array.isArray(data)) return [];
  return data.map((item) => item.estabelecimentoUuid).filter(Boolean);
}

export async function adicionarFavorito(
  estabelecimentoUuid: string
): Promise<FavoritoResponse> {
  const { data } = await api.put<FavoritoResponse>(
    `/favoritos/${estabelecimentoUuid}`
  );
  return data;
}

export async function removerFavorito(
  estabelecimentoUuid: string
): Promise<void> {
  await api.delete(`/favoritos/${estabelecimentoUuid}`);
}