import * as SecureStore from "expo-secure-store";

const CHAVE = "sessao_conectando_destinos";

export type Sessao = {
  token: string;
  uuid: string;
  nome: string;
  perfilCompleto: boolean;
};

export async function salvarSessao(sessao: Sessao) {
  await SecureStore.setItemAsync(CHAVE, JSON.stringify(sessao));
}

export async function carregarSessao(): Promise<Sessao | null> {
  try {
    const bruto = await SecureStore.getItemAsync(CHAVE);
    return bruto ? (JSON.parse(bruto) as Sessao) : null;
  } catch {
    return null;
  }
}

export async function limparSessao() {
  await SecureStore.deleteItemAsync(CHAVE);
}
