import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const CHAVE = "sessao_conectando_destinos";

export type Sessao = {
  token: string;
  uuid: string;
  nomeCompleto: string;
  perfilCompleto: boolean;
};

export async function salvarSessao(sessao: Sessao) {
  const valor = JSON.stringify(sessao);

  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CHAVE, valor);
    }
    return;
  }

  await SecureStore.setItemAsync(CHAVE, valor);
}

export async function carregarSessao(): Promise<Sessao | null> {
  try {
    let bruto: string | null = null;

    if (Platform.OS === "web") {
      bruto =
        typeof localStorage !== "undefined"
          ? localStorage.getItem(CHAVE)
          : null;
    } else {
      bruto = await SecureStore.getItemAsync(CHAVE);
    }

    return bruto ? (JSON.parse(bruto) as Sessao) : null;
  } catch {
    return null;
  }
}

export async function limparSessao() {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(CHAVE);
    }
    return;
  }

  await SecureStore.deleteItemAsync(CHAVE);
}