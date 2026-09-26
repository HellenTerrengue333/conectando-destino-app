import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Mensagem = {
  id: number;
  texto: string;
  horario: string;
  enviada: boolean;
};

type OpcaoSuporte = {
  id: string;
  icone: keyof typeof Ionicons.glyphMap;
  titulo: string;
  descricao: string;
  mensagem: string;
};

const opcoesSuporte: OpcaoSuporte[] = [
  {
    id: "comercio",
    icone: "storefront-outline",
    titulo: "Cadastrar meu comércio no app",
    descricao: "Preciso de ajuda para cadastrar meu comércio",
    mensagem:
      "Olá! Gostaria de cadastrar meu comércio no aplicativo. Poderiam me orientar sobre como realizar o cadastro?",
  },
  {
    id: "sistema",
    icone: "settings-outline",
    titulo: "Problemas com o sistema",
    descricao: "Estou enfrentando um problema no aplicativo",
    mensagem:
      "Olá! Estou enfrentando um problema no sistema e gostaria de solicitar ajuda.",
  },
  {
    id: "login",
    icone: "lock-closed-outline",
    titulo: "Erro de login ou cadastro",
    descricao: "Não consigo entrar ou criar minha conta",
    mensagem:
      "Olá! Estou tendo problemas para realizar meu login ou cadastro no aplicativo. Gostaria de ajuda para resolver o problema.",
  },
  {
    id: "documentos",
    icone: "document-text-outline",
    titulo: "Dúvidas sobre documentos",
    descricao: "Tenho dúvidas sobre documentos ou Cartas Frete",
    mensagem:
      "Olá! Tenho uma dúvida relacionada a documentos ou Cartas Frete e gostaria de ajuda.",
  },
  {
    id: "outro",
    icone: "chatbubble-ellipses-outline",
    titulo: "Outro assunto",
    descricao: "Quero falar sobre outro assunto",
    mensagem:
      "Olá! Gostaria de falar com o suporte sobre outro assunto.",
  },
];

export default function Suporte() {
  const [mensagem, setMensagem] = useState("");
  const [assuntoSelecionado, setAssuntoSelecionado] = useState(false);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);

  function obterHorario() {
    return new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function selecionarAssunto(opcao: OpcaoSuporte) {
    const novaMensagem: Mensagem = {
      id: Date.now(),
      texto: opcao.mensagem,
      horario: obterHorario(),
      enviada: true,
    };

    setMensagens([novaMensagem]);
    setAssuntoSelecionado(true);
  }

  function enviarMensagem() {
    const texto = mensagem.trim();

    if (!texto) {
      return;
    }

    const novaMensagem: Mensagem = {
      id: Date.now(),
      texto,
      horario: obterHorario(),
      enviada: true,
    };

    setMensagens((anteriores) => [
      ...anteriores,
      novaMensagem,
    ]);

    setMensagem("");
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 10}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.botaoVoltar}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons
              name="arrow-back"
              size={25}
              color="#2877A8"
            />
          </TouchableOpacity>

          <View style={styles.headerCentro}>
            <View style={styles.iconeSuporte}>
              <Ionicons
                name="headset-outline"
                size={23}
                color="#67B7E8"
              />
            </View>

            <View>
              <Text style={styles.titulo}>Suporte</Text>

              <View style={styles.statusContainer}>
                <View style={styles.status} />

                <Text style={styles.statusTexto}>
                  Atendimento disponível
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.espaco} />
        </View>

        <ScrollView
          style={styles.chat}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="on-drag"
        >
          {!assuntoSelecionado ? (
            <>
              <View style={styles.inicio}>
                <View style={styles.iconeInicio}>
                  <Ionicons
                    name="headset-outline"
                    size={32}
                    color="#67B7E8"
                  />
                </View>

                <Text style={styles.tituloInicio}>
                  Como podemos ajudar?
                </Text>

                <Text style={styles.textoInicio}>
                  Selecione uma opção abaixo para iniciar seu
                  atendimento.
                </Text>
              </View>

              <View style={styles.listaOpcoes}>
                {opcoesSuporte.map((opcao) => (
                  <TouchableOpacity
                    key={opcao.id}
                    style={styles.opcao}
                    activeOpacity={0.8}
                    onPress={() => selecionarAssunto(opcao)}
                  >
                    <View style={styles.iconeOpcao}>
                      <Ionicons
                        name={opcao.icone}
                        size={24}
                        color="#67B7E8"
                      />
                    </View>

                    <View style={styles.textosOpcao}>
                      <Text style={styles.tituloOpcao}>
                        {opcao.titulo}
                      </Text>

                      <Text style={styles.descricaoOpcao}>
                        {opcao.descricao}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#A9BBC5"
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : (
            <>
              <View style={styles.dataContainer}>
                <Text style={styles.dataTexto}>Hoje</Text>
              </View>

              {mensagens.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.linhaMensagem,
                    item.enviada
                      ? styles.linhaEnviada
                      : styles.linhaRecebida,
                  ]}
                >
                  <View
                    style={[
                      styles.mensagem,
                      item.enviada
                        ? styles.mensagemEnviada
                        : styles.mensagemRecebida,
                    ]}
                  >
                    <Text
                      style={[
                        styles.textoMensagem,
                        item.enviada
                          ? styles.textoEnviada
                          : styles.textoRecebida,
                      ]}
                    >
                      {item.texto}
                    </Text>

                    <View style={styles.horarioContainer}>
                      <Text
                        style={[
                          styles.horario,
                          item.enviada
                            ? styles.horarioEnviado
                            : styles.horarioRecebido,
                        ]}
                      >
                        {item.horario}
                      </Text>

                      {item.enviada && (
                        <Ionicons
                          name="checkmark-done"
                          size={15}
                          color="#FFFFFF"
                        />
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </>
          )}
        </ScrollView>

        {assuntoSelecionado && (
          <View style={styles.areaDigitacao}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={mensagem}
                onChangeText={setMensagem}
                placeholder="Digite sua mensagem..."
                placeholderTextColor="#9AAEB9"
                multiline
                maxLength={500}
                textAlignVertical="center"
              />

              <Text style={styles.contador}>
                {mensagem.length}/500
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.botaoEnviar,
                !mensagem.trim() &&
                  styles.botaoEnviarDesativado,
              ]}
              onPress={enviarMensagem}
              disabled={!mensagem.trim()}
              activeOpacity={0.8}
            >
              <Ionicons
                name="send"
                size={21}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FAFD",
  },

  header: {
    height: 72,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5EEF4",
  },

  botaoVoltar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },

  headerCentro: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 4,
  },

  iconeSuporte: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#EEF8FD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  titulo: {
    fontSize: 19,
    fontWeight: "700",
    color: "#2877A8",
  },

  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
  },

  status: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#55C878",
    marginRight: 5,
  },

  statusTexto: {
    fontSize: 12,
    color: "#71848E",
  },

  espaco: {
    width: 42,
  },

  chat: {
    flex: 1,
  },

  chatContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
    flexGrow: 1,
  },

  inicio: {
    alignItems: "center",
    marginBottom: 22,
  },

  iconeInicio: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },

  tituloInicio: {
    fontSize: 19,
    fontWeight: "700",
    color: "#2877A8",
    marginTop: 10,
  },

  textoInicio: {
    fontSize: 13,
    color: "#71848E",
    textAlign: "center",
    marginTop: 5,
    maxWidth: 300,
    lineHeight: 19,
  },

  listaOpcoes: {
    gap: 10,
  },

  opcao: {
    minHeight: 78,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E1EBF0",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 11,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },

  iconeOpcao: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#EEF8FD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  textosOpcao: {
    flex: 1,
    paddingRight: 8,
  },

  tituloOpcao: {
    fontSize: 14,
    fontWeight: "700",
    color: "#385563",
    lineHeight: 19,
  },

  descricaoOpcao: {
    fontSize: 12,
    color: "#81939D",
    marginTop: 3,
    lineHeight: 17,
  },

  dataContainer: {
    alignItems: "center",
    marginVertical: 8,
  },

  dataTexto: {
    fontSize: 12,
    color: "#8B9CA5",
    backgroundColor: "#EAF3F8",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },

  linhaMensagem: {
    width: "100%",
    marginBottom: 10,
    flexDirection: "row",
  },

  linhaEnviada: {
    justifyContent: "flex-end",
  },

  linhaRecebida: {
    justifyContent: "flex-start",
  },

  mensagem: {
    maxWidth: "82%",
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 7,
    borderRadius: 17,
  },

  mensagemEnviada: {
    backgroundColor: "#67B7E8",
    borderBottomRightRadius: 4,
  },

  mensagemRecebida: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "#E3EDF2",
  },

  textoMensagem: {
    fontSize: 15,
    lineHeight: 21,
  },

  textoEnviada: {
    color: "#FFFFFF",
  },

  textoRecebida: {
    color: "#425A66",
  },

  horarioContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 4,
  },

  horario: {
    fontSize: 10,
  },

  horarioEnviado: {
    color: "#E9F7FF",
  },

  horarioRecebido: {
    color: "#8B9CA5",
  },

  areaDigitacao: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5EEF4",
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 20,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 70,
  },

  inputContainer: {
    flex: 1,
    minHeight: 50,
    maxHeight: 120,
    backgroundColor: "#F3F7F9",
    borderRadius: 25,
    paddingLeft: 17,
    paddingRight: 42,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E1EBF0",
  },

  input: {
    fontSize: 15,
    color: "#304955",
    minHeight: 48,
    maxHeight: 100,
    paddingTop: 12,
    paddingBottom: 10,
    textAlignVertical: "center",
  },

  contador: {
    position: "absolute",
    right: 12,
    bottom: 5,
    fontSize: 9,
    color: "#9AAEB9",
  },

  botaoEnviar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#67B7E8",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },

  botaoEnviarDesativado: {
    backgroundColor: "#BFDDEA",
    elevation: 0,
  },
});