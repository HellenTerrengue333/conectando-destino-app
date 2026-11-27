
import { Stack, useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Termos() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: "Termos de Uso",
          headerShown: true,
          headerStyle: { backgroundColor: "#1e3a8a" },
          headerTintColor: "#fff",
        }}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>TERMOS DE USO</Text>
        <Text style={styles.subtitle}>Conectando Destinos</Text>

        <Text style={styles.date}>Última atualização: 27/11/2026</Text>

        <Text style={styles.heading}>1. Apresentação</Text>
        <Text style={styles.paragraph}>
          Bem-vindo ao Conectando Destinos! O aplicativo foi desenvolvido
          para auxiliar motoristas e profissionais do transporte rodoviário,
          oferecendo ferramentas digitais para organização de informações,
          consultas e apoio às atividades profissionais.
        </Text>

        <Text style={styles.heading}>2. Cadastro e conta</Text>
        <Text style={styles.paragraph}>
          Para utilizar determinadas funcionalidades, o usuário poderá
          precisar criar uma conta, fornecendo nome completo, e-mail,
          senha, fotografia de perfil e informações profissionais.
          O usuário é responsável pela veracidade das informações
          fornecidas e pela segurança de suas credenciais.
        </Text>

        <Text style={styles.heading}>3. Documentos profissionais</Text>
        <Text style={styles.paragraph}>
          O aplicativo poderá permitir o cadastro, envio, armazenamento
          ou consulta de documentos relacionados à atividade profissional,
          incluindo CNH, informações e documentos de seguros, registros
          relacionados à ANTT, cartas-frete e outros documentos do
          transporte rodoviário.
        </Text>

        <Text style={styles.paragraph}>
          O usuário declara possuir autorização para fornecer os
          documentos cadastrados e responsabiliza-se pela autenticidade
          e atualização das informações.
        </Text>

        <Text style={styles.heading}>4. Funcionalidades</Text>
        <Text style={styles.paragraph}>
          O aplicativo poderá disponibilizar consultas relacionadas
          à ANTT, calculadora de combustível, cadastro e organização
          de cartas-frete, perfil profissional, avaliações e outras
          ferramentas de apoio ao motorista.
        </Text>

        <Text style={styles.heading}>5. Responsabilidades do usuário</Text>
        <Text style={styles.paragraph}>
          O usuário compromete-se a fornecer informações verdadeiras,
          não utilizar o aplicativo para atividades ilegais, não cadastrar
          documentos falsificados ou de terceiros sem autorização e
          manter seus dados atualizados.
        </Text>

        <Text style={styles.heading}>6. Limitações e responsabilidade</Text>
        <Text style={styles.paragraph}>
          O Conectando Destinos é uma ferramenta de apoio e organização
          profissional. As informações disponibilizadas não substituem
          consultas aos órgãos oficiais, orientações profissionais ou
          análises realizadas por profissionais habilitados.
        </Text>

        <Text style={styles.heading}>7. Privacidade</Text>
        <Text style={styles.paragraph}>
          O tratamento das informações pessoais seguirá a Política de
          Privacidade do Conectando Destinos e a legislação brasileira,
          especialmente a Lei Geral de Proteção de Dados Pessoais (LGPD).
        </Text>

        <Text style={styles.heading}>8. Suspensão e encerramento</Text>
        <Text style={styles.paragraph}>
          O acesso poderá ser suspenso em situações de uso indevido,
          fraude, violação destes Termos ou determinação legal,
          respeitados os direitos do usuário.
        </Text>

        <Text style={styles.heading}>9. Alterações</Text>
        <Text style={styles.paragraph}>
          Estes Termos poderão ser atualizados para acompanhar mudanças
          nas funcionalidades, serviços e exigências legais.
        </Text>

        <Text style={styles.heading}>10. Legislação aplicável</Text>
        <Text style={styles.paragraph}>
          Estes Termos são regidos pelas leis da República Federativa
          do Brasil.
        </Text>

        <Text style={styles.heading}>11. Contato</Text>
        <Text style={styles.paragraph}>
          Aplicativo: Conectando Destinos{"\n"}
          Responsável: [Nome ou razão social]{"\n"}
          E-mail: [E-mail oficial de atendimento]
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Voltar ao cadastro</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 22,
    paddingBottom: 40,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0a3d91",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#64748b",
    marginTop: 5,
  },
  date: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 20,
    marginBottom: 15,
  },
  heading: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0a3d91",
    marginTop: 20,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 23,
    color: "#334155",
    textAlign: "justify",
  },
  button: {
    backgroundColor: "#0a3d91",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 30,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});
