import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { useCarrinho } from '../constants/contextCarrinho';
import { request } from '../services/api';

const PAGAMENTOS = [
  { id: 'Pix', icone: '💠' },
  { id: 'Cartão', icone: '💳' },
  { id: 'Dinheiro', icone: '💵' },
];

const formatarPreco = (valor: number) =>
  Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

const formatarCep = (digitos: string) =>
  digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;

/* Campo de texto com rótulo e destaque de erro */
function Campo({
  label,
  erro,
  style,
  ...props
}: { label: string; erro?: boolean; style?: any } & TextInputProps) {
  return (
    <View style={[styles.campo, style]}>
      <Text style={styles.campoLabel}>{label}</Text>
      <TextInput
        style={[styles.input, erro && styles.inputErro]}
        placeholderTextColor="#aaa"
        {...props}
      />
    </View>
  );
}

export default function CarrinhoScreen() {
  const router = useRouter();

  const {
    itens = [],
    alterarQuantidade = () => {},
    remover = () => {},
    limpar = () => {},
    total = 0,
    quantidadeTotal = 0,
  } = useCarrinho();

  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [cep, setCep] = useState('');
  const [pagamento, setPagamento] = useState('');
  const [obs, setObs] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [erros, setErros] = useState<Record<string, boolean>>({});
  const [pedidoFeito, setPedidoFeito] = useState<{ id?: number } | null>(null);

  const finalizar = async () => {
    setErro(null);

    const faltando: Record<string, boolean> = {
      rua: !rua.trim(),
      numero: !numero.trim(),
      bairro: !bairro.trim(),
      cidade: !cidade.trim(),
      cep: cep.length !== 8,
      pagamento: !pagamento,
    };

    setErros(faltando);

    if (Object.values(faltando).some(Boolean)) {
      setErro('Preencha o endereço completo e escolha a forma de pagamento.');
      return;
    }

    try {
      setEnviando(true);

      const resposta = await request<any>('/pedidos', {
        method: 'POST',
        body: JSON.stringify({
          itens: itens.map((i) => ({
            produtoId: i.id,
            quantidade: i.quantidade,
          })),
          rua: rua.trim(),
          numero: numero.trim(),
          bairro: bairro.trim(),
          cidade: cidade.trim(),
          cep,
          formaPagamento: pagamento,
          observacoes: obs.trim(),
        }),
      });

      limpar();
      setRua('');
      setNumero('');
      setBairro('');
      setCidade('');
      setCep('');
      setPagamento('');
      setObs('');
      setErros({});
      setPedidoFeito({ id: resposta?.id });
    } catch (e: any) {
      setErro(e?.message || 'Não foi possível finalizar o pedido.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* CABEÇALHO */}
            <View style={styles.header}>
              <View>
                <Text style={styles.headerTitle}>🛒 Carrinho</Text>
                <Text style={styles.headerSubtitle}>
                  {itens.length > 0
                    ? `${quantidadeTotal} ${quantidadeTotal === 1 ? 'item' : 'itens'} no carrinho`
                    : 'Seus produtos aparecem aqui'}
                </Text>
              </View>
            </View>

            {/* PEDIDO REALIZADO */}
            {pedidoFeito && (
              <View style={[styles.card, styles.centerCard]}>
                <Text style={styles.bigEmoji}>✅</Text>
                <Text style={styles.stateTitle}>Pedido realizado!</Text>
                {pedidoFeito.id ? (
                  <Text style={styles.orderNumber}>Pedido #{pedidoFeito.id}</Text>
                ) : null}
                <Text style={styles.stateText}>
                  Acompanhe o andamento na aba de pedidos.
                </Text>

                <TouchableOpacity
                  style={styles.primaryButton}
                  activeOpacity={0.85}
                  onPress={() => {
                    setPedidoFeito(null);
                    router.push('/Pedidos');
                  }}
                >
                  <Text style={styles.primaryButtonText}>Ver meus pedidos</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryButton}
                  activeOpacity={0.85}
                  onPress={() => {
                    setPedidoFeito(null);
                    router.push('/Bebidas');
                  }}
                >
                  <Text style={styles.secondaryButtonText}>
                    Continuar comprando
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* CARRINHO VAZIO */}
            {!pedidoFeito && itens.length === 0 && (
              <View style={[styles.card, styles.centerCard]}>
                <Text style={styles.bigEmoji}>🛒</Text>
                <Text style={styles.stateTitle}>Seu carrinho está vazio</Text>
                <Text style={styles.stateText}>
                  Adicione bebidas e lanches para começar o seu pedido.
                </Text>

                <TouchableOpacity
                  style={styles.primaryButton}
                  activeOpacity={0.85}
                  onPress={() => router.push('/Bebidas')}
                >
                  <Text style={styles.primaryButtonText}>Ver bebidas</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* CARRINHO COM ITENS */}
            {!pedidoFeito && itens.length > 0 && (
              <>
                {/* ITENS */}
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Seus itens</Text>

                    <TouchableOpacity onPress={limpar}>
                      <Text style={styles.linkDanger}>Limpar</Text>
                    </TouchableOpacity>
                  </View>

                  {itens.map((item, index) => (
                    <View
                      key={item.id}
                      style={[
                        styles.itemRow,
                        index < itens.length - 1 && styles.itemDivider,
                      ]}
                    >
                      <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                          {item.nome.trim().charAt(0).toUpperCase()}
                        </Text>
                      </View>

                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName} numberOfLines={1}>
                          {item.nome}
                        </Text>
                        <Text style={styles.itemUnit}>
                          {formatarPreco(item.preco)} cada
                        </Text>

                        <TouchableOpacity onPress={() => remover(item.id)}>
                          <Text style={styles.linkDanger}>Remover</Text>
                        </TouchableOpacity>
                      </View>

                      <View style={styles.itemRight}>
                        <Text style={styles.itemSubtotal}>
                          {formatarPreco(item.preco * item.quantidade)}
                        </Text>

                        <View style={styles.stepper}>
                          <TouchableOpacity
                            style={styles.stepperButton}
                            onPress={() => alterarQuantidade(item.id, -1)}
                          >
                            <Text style={styles.stepperSymbol}>−</Text>
                          </TouchableOpacity>

                          <Text style={styles.stepperValue}>
                            {item.quantidade}
                          </Text>

                          <TouchableOpacity
                            style={styles.stepperButton}
                            onPress={() => alterarQuantidade(item.id, 1)}
                          >
                            <Text style={styles.stepperSymbol}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>

                {/* ENDEREÇO */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>📍 Endereço de entrega</Text>

                  <Campo
                    label="Rua"
                    placeholder="Nome da rua"
                    value={rua}
                    onChangeText={setRua}
                    erro={erros.rua}
                  />

                  <View style={styles.linha}>
                    <Campo
                      style={{ flex: 1 }}
                      label="Número"
                      placeholder="Nº"
                      value={numero}
                      onChangeText={setNumero}
                      erro={erros.numero}
                    />
                    <Campo
                      style={{ flex: 2 }}
                      label="Bairro"
                      placeholder="Bairro"
                      value={bairro}
                      onChangeText={setBairro}
                      erro={erros.bairro}
                    />
                  </View>

                  <View style={styles.linha}>
                    <Campo
                      style={{ flex: 2 }}
                      label="Cidade"
                      placeholder="Cidade"
                      value={cidade}
                      onChangeText={setCidade}
                      erro={erros.cidade}
                    />
                    <Campo
                      style={{ flex: 1.4 }}
                      label="CEP"
                      placeholder="00000-000"
                      keyboardType="numeric"
                      value={formatarCep(cep)}
                      onChangeText={(t) =>
                        setCep(t.replace(/\D/g, '').slice(0, 8))
                      }
                      erro={erros.cep}
                    />
                  </View>
                </View>

                {/* PAGAMENTO */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>💰 Forma de pagamento</Text>

                  <View style={styles.pagamentos}>
                    {PAGAMENTOS.map((p) => {
                      const ativo = pagamento === p.id;

                      return (
                        <TouchableOpacity
                          key={p.id}
                          activeOpacity={0.85}
                          style={[
                            styles.pagamento,
                            ativo && styles.pagamentoAtivo,
                            erros.pagamento && !pagamento && styles.pagamentoErro,
                          ]}
                          onPress={() => setPagamento(p.id)}
                        >
                          <Text style={styles.pagamentoIcone}>{p.icone}</Text>
                          <Text
                            style={[
                              styles.pagamentoTexto,
                              ativo && styles.pagamentoTextoAtivo,
                            ]}
                          >
                            {p.id}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Campo
                    label="Observações (opcional)"
                    placeholder="Ex.: sem gelo, tocar a campainha..."
                    value={obs}
                    onChangeText={setObs}
                    multiline
                  />
                </View>

                {/* RESUMO */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Resumo do pedido</Text>

                  <View style={styles.resumoLinha}>
                    <Text style={styles.resumoLabel}>
                      Itens ({quantidadeTotal})
                    </Text>
                    <Text style={styles.resumoValor}>{formatarPreco(total)}</Text>
                  </View>

                  <View style={styles.resumoDivisor} />

                  <View style={styles.resumoLinha}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValor}>{formatarPreco(total)}</Text>
                  </View>

                  {erro && <Text style={styles.erroTexto}>{erro}</Text>}

                  <TouchableOpacity
                    style={[styles.primaryButton, enviando && { opacity: 0.7 }]}
                    activeOpacity={0.85}
                    onPress={finalizar}
                    disabled={enviando}
                  >
                    {enviando ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <Text style={styles.primaryButtonText}>
                        Finalizar pedido
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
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
  scrollContent: {
    paddingBottom: 130,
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

  /* CARDS */

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 18,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 10,

    elevation: 3,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  cardTitle: {
    color: '#222',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },

  centerCard: {
    alignItems: 'center',
    paddingVertical: 34,
  },

  bigEmoji: {
    fontSize: 56,
    marginBottom: 10,
  },

  stateTitle: {
    color: '#222',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },

  stateText: {
    color: '#777',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },

  orderNumber: {
    color: '#ff7a00',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 6,
  },

  /* ITENS */

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },

  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#fff3e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  avatarText: {
    color: '#ff7a00',
    fontSize: 18,
    fontWeight: '800',
  },

  itemInfo: {
    flex: 1,
    paddingRight: 8,
  },

  itemName: {
    color: '#222',
    fontSize: 15,
    fontWeight: '700',
  },

  itemUnit: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
    marginBottom: 4,
  },

  itemRight: {
    alignItems: 'flex-end',
  },

  itemSubtotal: {
    color: '#ff7a00',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
  },

  linkDanger: {
    color: '#d62828',
    fontSize: 12,
    fontWeight: '700',
  },

  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f6fa',
    borderRadius: 20,
  },

  stepperButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },

  stepperSymbol: {
    color: '#ff7a00',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 22,
  },

  stepperValue: {
    minWidth: 22,
    textAlign: 'center',
    color: '#222',
    fontSize: 14,
    fontWeight: '800',
  },

  /* FORMULÁRIO */

  linha: {
    flexDirection: 'row',
    gap: 10,
  },

  campo: {
    marginTop: 10,
  },

  campoLabel: {
    color: '#555',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },

  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: '#e2e2e2',
    borderRadius: 12,
    backgroundColor: '#fafafa',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#333',
  },

  inputErro: {
    borderColor: '#d62828',
    backgroundColor: '#fff6f6',
  },

  /* PAGAMENTO */

  pagamentos: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },

  pagamento: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#e2e2e2',
    backgroundColor: '#fafafa',
  },

  pagamentoAtivo: {
    borderColor: '#ff7a00',
    backgroundColor: '#fff3e8',
  },

  pagamentoErro: {
    borderColor: '#d62828',
  },

  pagamentoIcone: {
    fontSize: 22,
    marginBottom: 4,
  },

  pagamentoTexto: {
    color: '#555',
    fontSize: 13,
    fontWeight: '700',
  },

  pagamentoTextoAtivo: {
    color: '#ff7a00',
  },

  /* RESUMO */

  resumoLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },

  resumoLabel: {
    color: '#777',
    fontSize: 14,
  },

  resumoValor: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },

  resumoDivisor: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 12,
  },

  totalLabel: {
    color: '#222',
    fontSize: 17,
    fontWeight: '800',
  },

  totalValor: {
    color: '#ff7a00',
    fontSize: 22,
    fontWeight: '800',
  },

  erroTexto: {
    color: '#d62828',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 14,
  },

  /* BOTÕES */

  primaryButton: {
    height: 52,
    alignSelf: 'stretch',
    backgroundColor: '#ff7a00',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,

    shadowColor: '#ff7a00',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,

    elevation: 5,
  },

  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },

  secondaryButton: {
    height: 48,
    alignSelf: 'stretch',
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#ff7a00',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  secondaryButtonText: {
    color: '#ff7a00',
    fontSize: 15,
    fontWeight: '800',
  },
});