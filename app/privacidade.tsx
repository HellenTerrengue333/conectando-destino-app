
import { Stack, useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

export default function Privacidade() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: "Política de Privacidade",
          headerShown: true,
          headerStyle: { backgroundColor: "#1e3a8a" },
          headerTintColor: "#fff",
        }}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>POLÍTICA DE PRIVACIDADE</Text>
        <Text style={styles.subtitle}>Conectando Destinos</Text>

        <Text style={styles.date}>Última atualização: 27/11/2026</Text>

        <Text style={styles.heading}>1. Introdução</Text>
        <Text style={styles.paragraph}>
          A privacidade dos usuários é importante para o Conectando
          Destinos. Esta Política explica como as informações pessoais
          poderão ser coletadas, utilizadas, armazenadas e protegidas,
          observando a Lei Geral de Proteção de Dados Pessoais (LGPD).
        </Text>

        <Text style={styles.heading}>2. Dados que poderão ser coletados</Text>
        <Text style={styles.paragraph}>
          Dados cadastrais: nome completo, e-mail, senha, informações
          de autenticação e fotografia de perfil.
        </Text>
        <Text style={styles.paragraph}>
          Dados profissionais: informações da CNH, documentos de seguros,
          registros relacionados à ANTT, cartas-frete e outros documentos
          enviados pelo usuário.
        </Text>
        <Text style={styles.paragraph}>
          Dados de utilização: informações inseridas nas ferramentas,
          registros de utilização e informações técnicas necessárias
          ao funcionamento e à segurança do aplicativo.
        </Text>

        <Text style={styles.heading}>3. Finalidades do tratamento</Text>
        <Text style={styles.paragraph}>
          Os dados poderão ser utilizados para criar e administrar contas,
          permitir o acesso ao aplicativo, identificar o perfil do motorista,
          organizar documentos, disponibilizar consultas e ferramentas,
          melhorar os serviços e prevenir fraudes.
        </Text>

        <Text style={styles.heading}>4. Documentos profissionais</Text>
        <Text style={styles.paragraph}>
          Documentos como CNH, seguros, informações relacionadas à ANTT
          e cartas-frete poderão conter dados pessoais e financeiros.
          O tratamento deverá ocorrer para finalidades legítimas e
          compatíveis com os serviços oferecidos, respeitando os
          princípios previstos na LGPD.
        </Text>

        <Text style={styles.heading}>5. Compartilhamento</Text>
        <Text style={styles.paragraph}>
          Os dados não deverão ser comercializados. O compartilhamento
          poderá ocorrer quando necessário para funcionamento de serviços
          tecnológicos, cumprimento de obrigações legais, proteção de
          direitos ou mediante autorização do usuário, quando aplicável.
        </Text>

        <Text style={styles.heading}>6. Segurança</Text>
        <Text style={styles.paragraph}>
          Deverão ser adotadas medidas técnicas e administrativas
          adequadas para proteger as informações contra acessos não
          autorizados, perda, alteração ou divulgação indevida.
          Nenhum sistema é completamente livre de riscos.
        </Text>

        <Text style={styles.heading}>7. Armazenamento e exclusão</Text>
        <Text style={styles.paragraph}>
          Os dados serão mantidos pelo período necessário às finalidades
          do tratamento, observadas as obrigações legais. O usuário poderá
          solicitar a exclusão de sua conta e de seus dados, ressalvadas
          as hipóteses legais de conservação.
        </Text>

        <Text style={styles.heading}>8. Direitos dos usuários</Text>
        <Text style={styles.paragraph}>
          Nos termos da LGPD, o usuário poderá solicitar confirmação
          do tratamento, acesso aos dados, correção, anonimização,
          bloqueio ou eliminação de dados desnecessários, informações
          sobre compartilhamento e revogação do consentimento quando
          aplicável.
        </Text>

        <Text style={styles.heading}>9. Login com Google</Text>
        <Text style={styles.paragraph}>
          Caso o usuário utilize o login com Google, poderão ser recebidas
          informações disponibilizadas pelo serviço de autenticação,
          conforme as permissões concedidas e configurações da integração.
        </Text>

        <Text style={styles.heading}>10. Serviços de terceiros</Text>
        <Text style={styles.paragraph}>
          O aplicativo poderá utilizar serviços externos de autenticação,
          armazenamento e consulta de informações. Esses serviços possuem
          suas próprias políticas e condições de utilização.
        </Text>

        <Text style={styles.heading}>11. Alterações</Text>
        <Text style={styles.paragraph}>
          Esta Política poderá ser atualizada para refletir mudanças
          nas funcionalidades, tecnologias ou exigências legais.
        </Text>

        <Text style={styles.heading}>12. Contato e solicitações</Text>
        <Text style={styles.paragraph}>
          Aplicativo: Conectando Destinos{"\n"}
          Responsável: [Nome ou razão social]{"\n"}
          E-mail de privacidade: [E-mail oficial]{"\n"}
          Encarregado, quando aplicável: [Contato]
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
    fontSize: 23,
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
    marginBottom: 8,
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
