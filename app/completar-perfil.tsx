import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { api, mensagemDeErro } from "../services/api";

function exibirAlerta(titulo: string, mensagem: string) {
  if (Platform.OS === "web") {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
}

function formatarCpf(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 11);
  return digitos
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatarTelefone(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 11);
  if (digitos.length <= 10) {
    return digitos
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }
  return digitos
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function formatarDataBr(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 8);
  return digitos
    .replace(/(\d{2})(\d)/, "$1/$2")
    .replace(/(\d{2})(\d)/, "$1/$2");
}

function dataBrParaIso(dataBr: string): string | null {
  const partes = dataBr.split("/");
  if (partes.length !== 3) return null;
  const [dia, mes, ano] = partes;
  if (dia.length !== 2 || mes.length !== 2 || ano.length !== 4) return null;

  const d = Number(dia);
  const m = Number(mes);
  const a = Number(ano);
  if (m < 1 || m > 12 || d < 1 || d > 31 || a < 1900 || a > 2100) return null;

  return `${ano}-${mes}-${dia}`;
}

export default function CompletarPerfil() {
  const router = useRouter();
  const { sessao, atualizarSessao, sair } = useAuth();

  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSalvar() {
    if (salvando) return;

    const cpfLimpo = cpf.replace(/\D/g, "");
    const telefoneLimpo = telefone.replace(/\D/g, "");
    const dataIso = dataBrParaIso(dataNascimento);

    if (cpfLimpo.length !== 11) {
      exibirAlerta("CPF inválido", "Informe os 11 dígitos do seu CPF.");
      return;
    }

    if (telefoneLimpo.length < 10) {
      exibirAlerta("Telefone inválido", "Informe um telefone com DDD.");
      return;
    }

    if (!dataIso) {
      exibirAlerta(
        "Data inválida",
        "Informe sua data de nascimento completa (DD/MM/AAAA)."
      );
      return;
    }

    try {
      setSalvando(true);

      const { data } = await api.put("/motoristas/me", {
        cpf: cpfLimpo,
        telefone: telefoneLimpo,
        dataNascimento: dataIso,
      });

      await atualizarSessao({
        perfilCompleto: data?.perfilCompleto ?? true,
      });
      router.replace("/home");
    } catch (erro) {
      console.error("Erro ao completar perfil:", erro);
      exibirAlerta("Erro ao salvar", mensagemDeErro(erro));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.iconeHeader}>
            <Ionicons name="id-card-outline" size={34} color="#0A3D91" />
          </View>

          <Text style={styles.title}>Complete seu cadastro</Text>
          <Text style={styles.subtitle}>
            Olá{sessao?.nomeCompleto ? `, ${sessao.nomeCompleto.split(" ")[0]}` : ""}! Precisamos de mais alguns dados para liberar seu acesso.
          </Text>

          <Text style={styles.label}>CPF</Text>
          <TextInput
            style={styles.input}
            placeholder="000.000.000-00"
            placeholderTextColor="#94a3b8"
            keyboardType="numeric"
            value={cpf}
            onChangeText={(t) => setCpf(formatarCpf(t))}
            editable={!salvando}
          />

          <Text style={styles.label}>Telefone / WhatsApp</Text>
          <TextInput
            style={styles.input}
            placeholder="(67) 99999-9999"
            placeholderTextColor="#94a3b8"
            keyboardType="phone-pad"
            value={telefone}
            onChangeText={(t) => setTelefone(formatarTelefone(t))}
            editable={!salvando}
          />

          <Text style={styles.label}>Data de Nascimento</Text>
          <TextInput
            style={styles.input}
            placeholder="DD/MM/AAAA"
            placeholderTextColor="#94a3b8"
            keyboardType="numeric"
            value={dataNascimento}
            onChangeText={(t) => setDataNascimento(formatarDataBr(t))}
            editable={!salvando}
          />

          <TouchableOpacity
            style={[styles.button, salvando && { opacity: 0.7 }]}
            onPress={handleSalvar}
            disabled={salvando}
            activeOpacity={0.85}
          >
            {salvando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Concluir e Entrar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={sair}
            disabled={salvando}
          >
            <Ionicons name="log-out-outline" size={18} color="#dc2626" />
            <Text style={styles.logoutText}>Sair desta conta</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f1f5f9" },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    padding: 24,
    maxWidth: 460,
    width: "100%",
    alignSelf: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  iconeHeader: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#0A3D91",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 22,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
  },
  input: {
    minHeight: 50,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#dbe2ea",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#1e293b",
    marginBottom: 14,
  },
  button: {
    minHeight: 52,
    backgroundColor: "#0A3D91",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 18,
    paddingVertical: 8,
  },
  logoutText: {
    color: "#dc2626",
    fontSize: 14,
    fontWeight: "600",
  },
});