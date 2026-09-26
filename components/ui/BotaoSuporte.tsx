import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useRef } from "react";
import {
  Animated,
  PanResponder,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

export default function BotaoSuporte() {
  const { width, height } = useWindowDimensions();

  const tamanho = 62;

  const posicao = useRef({
    x: width - tamanho - 20,
    y: height - tamanho - 100,
  });

  const inicio = useRef({
    x: 0,
    y: 0,
  });

  const moveu = useRef(false);

  const pan = useRef(
    new Animated.ValueXY({
      x: 0,
      y: 0,
    })
  ).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,

      onPanResponderGrant: () => {
        inicio.current = {
          x: posicao.current.x,
          y: posicao.current.y,
        };

        moveu.current = false;
      },

      onPanResponderMove: (_, gesture) => {
        if (Math.abs(gesture.dx) > 5 || Math.abs(gesture.dy) > 5) {
          moveu.current = true;
        }

        let x = inicio.current.x + gesture.dx;
        let y = inicio.current.y + gesture.dy;

        x = Math.max(10, Math.min(x, width - tamanho - 10));
        y = Math.max(10, Math.min(y, height - tamanho - 10));

        pan.setValue({
          x: x - (width - tamanho - 20),
          y: y - (height - tamanho - 100),
        });

        posicao.current = {
          x,
          y,
        };
      },

      onPanResponderRelease: () => {
        if (!moveu.current) {
          router.push("/suporte");
        }

        pan.flattenOffset();
      },
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.container,
        {
          right: 20,
          bottom: 100,
          transform: [
            {
              translateX: pan.x,
            },
            {
              translateY: pan.y,
            },
          ],
        },
      ]}
    >
      <View style={styles.botao}>
        <View style={styles.icone}>
          <Ionicons
            name="chatbubble"
            size={34}
            color="#67B7E8"
          />

          <Ionicons
            name="headset"
            size={14}
            color="#FFFFFF"
            style={styles.fone}
          />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    width: 62,
    height: 62,
    zIndex: 9999,
    elevation: 9999,
  },

  botao: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.22,
    shadowRadius: 5,
  },

  icone: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },

  fone: {
    position: "absolute",
    top: 12,
    alignSelf: "center",
  },
});