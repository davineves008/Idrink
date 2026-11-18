import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';

import { request } from '../services/api';

type Pedido = {
  id: number;
  dataPedido: string;
  valorTotal: number;
  status: string;
};

const formatarPreco = (valor: number) =>
  Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

/* Corta as casas decimais extras da data (o celular não lê mais de 3) */
function formatarData(valor: string) {
  const data = new Date(valor.replace(/(\.\d{3})\d+/, '$1'));

  if (isNaN(data.getTime())) return valor;

  const dia = data.toLocaleDateString('pt-BR');
  const hora = data.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${dia} às ${hora}`;
}

/* Cor e ícone de cada status */
function infoStatus(status: string) {
  const s = (status || '').toLowerCase();

  if (s.includes('cancel'))
    return { icone: '❌', cor: '#c62828', fundo: '#fdeaea' };

  if (s.includes('entregue') || s.includes('conclu') || s.includes('finaliz'))
    return { icone: '✅', cor: '#198754', fundo: '#dff5e7' };

  if (s.includes('entrega') || s.includes('saiu'))
    return { icone: '🛵', cor: '#6f42c1', fundo: '#f0e8fb' };

  if (s.includes('prepar'))
    return { icone: '👨‍🍳', cor: '#0b5ed7', fundo: '#e7f0ff' };

  if (s.includes('pend'))
    return { icone: '🕒', cor: '#b26a00', fundo: '#fff4e0' };

  return { icone: '📦', cor: '#555555', fundo: '#eeeeee' };
}

export default function PedidosScreen() {
  const router = useRouter();

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async (puxando = false) => {
    if (puxando) setAtualizando(true);
    setErro(null);

    try {
      const dados = await request<Pedido[]>('/pedidos');
      setPedidos(Array.isArray(dados) ? dados : []);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro desconhecido');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const totalGasto = pedidos.reduce((soma, p) => soma + Number(p.valorTotal), 0);

  const cabecalho = (
    <View>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🧾 Meus pedidos</Text>
        <Text style={styles.headerSubtitle}>
          Acompanhe o histórico das suas compras
        </Text>
      </View>

      {!erro && pedidos.length > 0 && (
        <View style={styles.resumo}>
          <View style={styles.resumoBox}>
            <Text style={styles.resumoNumero}>{pedidos.length}</Text>
            <Text style={styles.resumoLabel}>
              {pedidos.length === 1 ? 'pedido' : 'pedidos'}
            </Text>
          </View>

          <View style={styles.resumoBox}>
            <Text style={styles.resumoNumero}>{formatarPreco(totalGasto)}</Text>
            <Text style={styles.resumoLabel}>total gasto</Text>
          </View>
        </View>
      )}
    </View>
  );

  const vazio = carregando ? (
    <View style={styles.estado}>
      <ActivityIndicator size="large" color="#ff7a00" />
      <Text style={styles.estadoTexto}>Carregando pedidos...</Text>
    </View>
  ) : erro ? (
    <View style={styles.estado}>
      <Text style={styles.estadoEmoji}>⚠️</Text>
      <Text style={styles.estadoTitulo}>Não foi possível carregar</Text>
      <Text style={styles.estadoTexto}>{erro}</Text>

      <TouchableOpacity
        style={styles.botao}
        activeOpacity={0.85}
        onPress={() => {
          setCarregando(true);
          carregar();
        }}
      >
        <Text style={styles.botaoTexto}>Tentar novamente</Text>
      </TouchableOpacity>
    </View>
  ) : (
    <View style={styles.estado}>
      <Text style={styles.estadoEmoji}>🧾</Text>
      <Text style={styles.estadoTitulo}>Nenhum pedido ainda</Text>
      <Text style={styles.estadoTexto}>
        Quando você finalizar uma compra, ela aparece aqui.
      </Text>

      <TouchableOpacity
        style={styles.botao}
        activeOpacity={0.85}
        onPress={() => router.push('/Bebidas')}
      >
        <Text style={styles.botaoTexto}>Fazer um pedido</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <FlatList
          data={erro ? [] : pedidos}
          keyExtractor={(p) => String(p.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.lista}
          ListHeaderComponent={cabecalho}
          ListEmptyComponent={vazio}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregar(true)}
              colors={['#ff7a00']}
              tintColor="#ff7a00"
            />
          }
          renderItem={({ item }) => {
            const status = infoStatus(item.status);

            return (
              <View style={[styles.card, { borderLeftColor: status.cor }]}>
                <View style={styles.cardTopo}>
                  <View>
                    <Text style={styles.pedidoNumero}>Pedido #{item.id}</Text>
                    <Text style={styles.pedidoData}>
                      {formatarData(item.dataPedido)}
                    </Text>
                  </View>

                  <View style={[styles.badge, { backgroundColor: status.fundo }]}>
                    <Text style={[styles.badgeTexto, { color: status.cor }]}>
                      {status.icone} {item.status}
                    </Text>
                  </View>
                </View>

                <View style={styles.divisor} />

                <View style={styles.cardRodape}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValor}>
                    {formatarPreco(item.valorTotal)}
                  </Text>
                </View>
              </View>
            );
          }}
        />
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

  /* espaço para o menu inferior */
  lista: {
    paddingBottom: 130,
  },

  /* HEADER */

  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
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

  /* RESUMO */

  resumo: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 18,
    marginBottom: 6,
  },

  resumoBox: {
    flex: 1,
    backgroundColor: '#ff7a00',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },

  resumoNumero: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },

  resumoLabel: {
    color: '#ffe3cc',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },

  /* CARD DO PEDIDO */

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderLeftWidth: 5,
    marginHorizontal: 20,
    marginTop: 14,
    padding: 16,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 8,

    elevation: 3,
  },

  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },

  pedidoNumero: {
    color: '#222',
    fontSize: 17,
    fontWeight: '800',
  },

  pedidoData: {
    color: '#888',
    fontSize: 12,
    marginTop: 3,
  },

  badge: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },

  badgeTexto: {
    fontSize: 12,
    fontWeight: '800',
  },

  divisor: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 14,
  },

  cardRodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  totalLabel: {
    color: '#777',
    fontSize: 14,
    fontWeight: '600',
  },

  totalValor: {
    color: '#ff7a00',
    fontSize: 20,
    fontWeight: '800',
  },

  /* ESTADOS */

  estado: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 50,
  },

  estadoEmoji: {
    fontSize: 54,
    marginBottom: 10,
  },

  estadoTitulo: {
    color: '#222',
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },

  estadoTexto: {
    color: '#777',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },

  botao: {
    height: 48,
    paddingHorizontal: 28,
    backgroundColor: '#ff7a00',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },

  botaoTexto: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});