import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { request } from '../services/api';

const formatarPreco = (valor: number) =>
  Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

export default function PagamentoScreen() {
  const router = useRouter();

  const { pedidoId, total, forma } = useLocalSearchParams<{
    pedidoId?: string;
    total?: string;
    forma?: string;
  }>();

  const valor = total && !isNaN(Number(total)) ? Number(total) : null;
  const ehPix = (forma || '').toLowerCase() === 'pix';

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const continuar = async () => {
    setErro(null);

    try {
      setEnviando(true);

      if (pedidoId) {
        await request(`/pedidos/${pedidoId}/confirmar`, { method: 'POST' });
      }

      router.push('/Pedidos');
    } catch (e: any) {
      setErro(e?.message || 'Não foi possível confirmar o pedido.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* CABEÇALHO */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>💳 Pagamento</Text>
            <Text style={styles.headerSubtitle}>
              {pedidoId ? `Pedido #${pedidoId} realizado` : 'Pedido realizado'}
            </Text>
          </View>

          {ehPix ? (
            /* PIX: QR CODE */
            <View style={[styles.card, styles.centerCard]}>
              <Text style={styles.titulo}>Pague com Pix</Text>

              {valor !== null && (
                <>
                  <Text style={styles.valorLabel}>Valor a pagar</Text>
                  <Text style={styles.valor}>{formatarPreco(valor)}</Text>
                </>
              )}

              <View style={styles.qrBox}>
                <Image
                  source={require('../../assets/images/MeuQR-Code.jpeg')}
                  style={styles.qrImage}
                  resizeMode="contain"
                />
              </View>

              <Text style={styles.texto}>
                Abra o app do seu banco, escolha pagar com Pix e escaneie o QR
                code acima.
              </Text>
            </View>
          ) : (
            /* CARTÃO / DINHEIRO: PAGA NA ENTREGA */
            <View style={[styles.card, styles.centerCard]}>
              <Text style={styles.emoji}>🛵</Text>
              <Text style={styles.titulo}>Pagamento na entrega</Text>

              {valor !== null && (
                <Text style={styles.valor}>{formatarPreco(valor)}</Text>
              )}

              <Text style={styles.texto}>
                Você escolheu pagar com {forma || 'a forma combinada'}. É só
                pagar ao entregador quando o pedido chegar.
              </Text>
            </View>
          )}

          {/* CONTINUAR */}
          <View style={styles.botaoArea}>
            {erro && <Text style={styles.erroTexto}>{erro}</Text>}

            <TouchableOpacity
              style={[styles.botao, enviando && { opacity: 0.7 }]}
              activeOpacity={0.85}
              onPress={continuar}
              disabled={enviando}
            >
              {enviando ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.botaoTexto}>Continuar</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },

  safeArea: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 40,
  },

  /* HEADER */

  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
    marginBottom: 18,
  },

  headerTitle: {
    color: '#ff6b00',
    fontSize: 26,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: '#888',
    fontSize: 13,
    marginTop: 3,
  },

  /* CARD */

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    marginHorizontal: 20,
    padding: 22,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 10,

    elevation: 3,
  },

  centerCard: {
    alignItems: 'center',
  },

  emoji: {
    fontSize: 54,
    marginBottom: 10,
  },

  titulo: {
    color: '#222',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },

  valorLabel: {
    color: '#888',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 14,
  },

  valor: {
    color: '#ff7a00',
    fontSize: 32,
    fontWeight: '800',
    marginTop: 2,
    marginBottom: 6,
  },

  qrBox: {
    width: 260,
    height: 260,
    padding: 12,
    marginTop: 12,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eeeeee',
  },

  qrImage: {
    width: '100%',
    height: '100%',
  },

  texto: {
    color: '#777',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 16,
  },

  /* BOTÃO */

  botaoArea: {
    paddingHorizontal: 20,
    marginTop: 20,
  },

  erroTexto: {
    color: '#d62828',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },

  botao: {
    height: 52,
    backgroundColor: '#ff7a00',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#ff7a00',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,

    elevation: 5,
  },

  botaoTexto: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
});