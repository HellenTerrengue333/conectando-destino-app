import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { api, registrarAoExpirar } from "../services/api";
import {
    Sessao,
    carregarSessao,
    limparSessao,
    salvarSessao,
} from "../services/tokenStorage";

type DadosRegistro = {
  nomeCompleto: string;
  email: string;
  senha: string;
  cpf?: string;
  telefone?: string;
  dataNascimento?: string; // AAAA-MM-DD
};

type AuthContextType = {
  sessao: Sessao | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<Sessao>;
  registrar: (dados: DadosRegistro) => Promise<Sessao>;
  entrarComGoogle: (idToken: string) => Promise<Sessao>;
  atualizarSessao: (parcial: Partial<Sessao>) => Promise<void>;
  sair: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarSessao()
      .then(setSessao)
      .finally(() => setCarregando(false));

    registrarAoExpirar(() => setSessao(null));
    return () => registrarAoExpirar(null);
  }, []);

  async function autenticar(rota: string, corpo: object) {
    const { data } = await api.post<Sessao>(rota, corpo);
    const nova: Sessao = {
      token: data.token,
      uuid: data.uuid,
      nomeCompleto: data.nomeCompleto,
      perfilCompleto: data.perfilCompleto,
    };
    await salvarSessao(nova);
    setSessao(nova);
    return nova;
  }

  const entrar = (email: string, senha: string) =>
    autenticar("/auth/login", { email, senha });

  const registrar = (dados: DadosRegistro) =>
    autenticar("/auth/register", dados);

  const entrarComGoogle = (idToken: string) =>
    autenticar("/auth/google", { idToken });

  const atualizarSessao = async (parcial: Partial<Sessao>) => {
    if (!sessao) return;
    const nova = { ...sessao, ...parcial };
    await salvarSessao(nova);
    setSessao(nova);
  };

  const sair = useCallback(async () => {
    await limparSessao();
    setSessao(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        sessao,
        carregando,
        entrar,
        registrar,
        entrarComGoogle,
        atualizarSessao,
        sair,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
