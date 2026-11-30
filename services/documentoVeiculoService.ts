import { api } from "./api";

export type DocumentoVeiculoRequest = {
  anoExercicio: number;
};

export type DocumentoVeiculoResponse = {
  uuid: string;
  anoExercicio: number;
  urlArquivo: string | null;
  statusVerificacao: string;
};

export async function listarDocumentosVeiculo(
  veiculoUuid: string
): Promise<DocumentoVeiculoResponse[]> {
  const { data } = await api.get<DocumentoVeiculoResponse[]>(
    `/veiculos/${veiculoUuid}/documentos`
  );
  return data;
}

export async function criarDocumentoVeiculo(
  veiculoUuid: string,
  payload: DocumentoVeiculoRequest
): Promise<DocumentoVeiculoResponse> {
  const { data } = await api.post<DocumentoVeiculoResponse>(
    `/veiculos/${veiculoUuid}/documentos`,
    payload
  );
  return data;
}

export async function atualizarDocumentoVeiculo(
  veiculoUuid: string,
  documentoUuid: string,
  payload: DocumentoVeiculoRequest
): Promise<DocumentoVeiculoResponse> {
  const { data } = await api.put<DocumentoVeiculoResponse>(
    `/veiculos/${veiculoUuid}/documentos/${documentoUuid}`,
    payload
  );
  return data;
}

export async function deletarDocumentoVeiculo(
  veiculoUuid: string,
  documentoUuid: string
): Promise<void> {
  await api.delete(`/veiculos/${veiculoUuid}/documentos/${documentoUuid}`);
}