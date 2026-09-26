import { Stack } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function CalcCombustivel() {
  const [origem, setOrigem] = useState("");
  const [destino, setDestino] = useState("");
  const [distancia, setDistancia] = useState("");
  const [consumo, setConsumo] = useState("");
  const [preco, setPreco] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<{ litros: string; valor: string } | null>(null);

  async function getCoordenadas(local: string) {
    const response = await fetch(
      `https://api.openrouteservice.org/geocode/search?api_key=eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImMzNDZlMGRiMjAzOTQ4NjhiMTMzNTM3YjNkOGE1YmFmIiwiaCI6Im11cm11cjY0In0=&text=${encodeURIComponent(local)}`
    );
    const data = await response.json();
    return data.features[0].geometry.coordinates;
  }

  async function calcularDistancia() {
    if (!origem || !destino) {
      Alert.alert("Erro", "Preencha origem e destino");
      return;
    }

    try {
      setCarregando(true);

      const origemCoord = await getCoordenadas(origem);
      const destinoCoord = await getCoordenadas(destino);

      const response = await fetch(
        "https://api.openrouteservice.org/v2/directions/driving-car",
        {
          method: "POST",
          headers: {
            Authorization: "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImMzNDZlMGRiMjAzOTQ4NjhiMTMzNTM3YjNkOGE1YmFmIiwiaCI6Im11cm11cjY0In0=",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            coordinates: [origemCoord, destinoCoord],
          }),
        }
      );

      const data = await response.json();
      const km = data.routes[0].summary.distance / 1000;
      setDistancia(km.toFixed(2));
    } catch {
      Alert.alert("Erro", "Não foi possível calcular a distância");
    } finally {
      setCarregando(false);
    }
  }

  function calcular() {
    if (!distancia || !consumo || !preco) {
      Alert.alert("Erro", "Preencha todos os campos!");
      return;
    }

    const distanciaNum = parseFloat(distancia);
    const consumoNum = parseFloat(consumo.replace(",", "."));
    const precoNum = parseFloat(preco.replace(",", "."));

    if (isNaN(distanciaNum) || isNaN(consumoNum) || isNaN(precoNum)) {
      Alert.alert("Erro", "Valores inválidos!");
      return;
    }

    const litros = distanciaNum / consumoNum;
    const valorTotal = litros * precoNum;

    setResultado({
      litros: litros.toFixed(2),
      valor: valorTotal.toFixed(2),
    });
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: "Combustível",
          headerStyle: { backgroundColor: "#1e3a8a" },
          headerTintColor: "#fff",
        }}
      />

      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Calculadora de Combustível</Text>

          <Text style={styles.label}>Origem</Text>
          <TextInput
            placeholder="Ex: Naviraí MS"
            placeholderTextColor="#555"
            style={styles.input}
            value={origem}
            onChangeText={setOrigem}
          />

          <Text style={styles.label}>Destino</Text>
          <TextInput
            placeholder="Ex: Dourados MS"
            placeholderTextColor="#555"
            style={styles.input}
            value={destino}
            onChangeText={setDestino}
          />

          <TouchableOpacity style={styles.buttonGreen} onPress={calcularDistancia}>
            <Text style={styles.buttonText}>
              {carregando ? "Calculando..." : "Calcular distância automática"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.label}>Distância (km)</Text>
          <TextInput
            style={[styles.input, styles.disabled]}
            value={distancia}
            editable={false}
          />

          <Text style={styles.label}>Consumo (km/L)</Text>
          <TextInput
            keyboardType="decimal-pad"
            placeholder="Ex: 10,5"
            placeholderTextColor="#555"
            style={styles.input}
            value={consumo}
            onChangeText={(text) => setConsumo(text.replace(/[^0-9,]/g, ""))}
          />

          <Text style={styles.label}>Preço (R$)</Text>
          <TextInput
            keyboardType="decimal-pad"
            placeholder="Ex: 5,79"
            placeholderTextColor="#555"
            style={styles.input}
            value={preco}
            onChangeText={(text) => setPreco(text.replace(/[^0-9,]/g, ""))}
          />

          <TouchableOpacity style={styles.buttonBlue} onPress={calcular}>
            <Text style={styles.buttonText}>Calcular gasto</Text>
          </TouchableOpacity>

          {resultado && (
            <View style={styles.result}>
              <Text style={styles.resultText}>Litros: {resultado.litros} L</Text>
              <Text style={styles.resultText}>Total: R$ {resultado.valor}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#1e3a8a",
    borderRadius: 20,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 20,
  },
  label: {
    color: "#fff",
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#fff",
    color: "#000",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  disabled: {
    backgroundColor: "#e5e5e5",
    color: "#000",
  },
  buttonGreen: {
    backgroundColor: "#16a34a",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 15,
  },
  buttonBlue: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  result: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#0f172a",
    borderRadius: 10,
  },
  resultText: {
    color: "#fff",
    fontWeight: "bold",
  },
});