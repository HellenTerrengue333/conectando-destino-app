
import axios from "axios";
import { carregarSessao, limparSessao } from "./tokenStorage";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim() ||
  "https://conectando-destinos-production.up.railway.app/api/v1";

export const api = axios.create({
  baseURL: API_URL.replace(/\/+$/, ""),
  timeout: 15000,
});

// Injeta o Bearer em toda requisição
api.interceptors.request.use(async (config) => {
  const sessao = await carregarSessao();

  if (sessao?.token) {
    config.headers.Authorization = `Bearer ${sessao.token}`;
  }

  return config;
});

// 401 fora de /auth = token expirado: limpa a sessão e avisa o AuthContext
let aoExpirar: (() => void) | null = null;

export function registrarAoExpirar(fn: (() => void) | null) {
  aoExpirar = fn;
}

api.interceptors.response.use(
  (resposta) => resposta,
  async (erro) => {
    const url: string = erro.config?.url ?? "";

    if (erro.response?.status === 401 && !url.startsWith("/auth/")) {
      await limparSessao();
      aoExpirar?.();
    }

    return Promise.reject(erro);
  },
);

// A API devolve { status, erro }; validações vêm como "campo: mensagem"
export function mensagemDeErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    if (!erro.response) {
      return "Não foi possível conectar ao servidor.";
    }

    return erro.response.data?.erro ?? "Erro inesperado. Tente novamente.";
  }

  return "Erro inesperado. Tente novamente.";
}
