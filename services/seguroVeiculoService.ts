import { api } from "./api";

export type SeguroVeiculoRequest = {
  nomeSeguradora: string;
  numeroApolice: string;
  dataInicioVigencia: string;
  dataFimVigencia: string;
};

export type SeguroVeiculoResponse = {
  uuid: string;
  nomeSeguradora: string;
  numeroApolice: string;
  dataInicioVigencia: string;
  dataFimVigencia: string;
  urlArquivo: string | null;
  statusVerificacao: string;
};

export async function listarSegurosVeiculo(
  veiculoUuid: string
): Promise<SeguroVeiculoResponse[]> {
  const { data } = await api.get<SeguroVeiculoResponse[]>(
    `/veiculos/${veiculoUuid}/seguros`
  );
  return data;
}

export async function criarSeguroVeiculo(
  veiculoUuid: string,
  payload: SeguroVeiculoRequest
): Promise<SeguroVeiculoResponse> {
  const { data } = await api.post<SeguroVeiculoResponse>(
    `/veiculos/${veiculoUuid}/seguros`,
    payload
  );
  return data;
}

export async function atualizarSeguroVeiculo(
  veiculoUuid: string,
  seguroUuid: string,
  payload: SeguroVeiculoRequest
): Promise<SeguroVeiculoResponse> {
  const { data } = await api.put<SeguroVeiculoResponse>(
    `/veiculos/${veiculoUuid}/seguros/${seguroUuid}`,
    payload
  );
  return data;
}

export async function deletarSeguroVeiculo(
  veiculoUuid: string,
  seguroUuid: string
): Promise<void> {
  await api.delete(`/veiculos/${veiculoUuid}/seguros/${seguroUuid}`);
}