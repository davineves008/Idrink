
import {
  Tabs,
  TabSlot,
  TabList,
  TabTrigger,
} from 'expo-router/ui';
import { usePathname, router } from 'expo-router';
import React, { useState } from 'react';



import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { logout } from '../services/auth';
import { useCarrinho } from '../constants/contextCarrinho';
import { Ionicons } from '@expo/vector-icons';

const ROTAS_SEM_MENU = ['/', '/cadastro'];

const OPCOES = [
  { nome: 'Home', icone: '🏠', rota: '/explore' },
  { nome: 'Bebidas', icone: '🥤', rota: '/Bebidas' },
  { nome: 'Lanches', icone: '🍔', rota: '/Lanches' },
  { nome: 'Pedidos', icone: '🧾', rota: '/Pedidos' },
  { nome: 'Carrinho', icone: '🛒', rota: '/Carrinho' },
];

export default function AppTabs() {
  const [menuAberto, setMenuAberto] = useState(false);
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { limpar } = useCarrinho();

  const esconder = ROTAS_SEM_MENU.includes(pathname);

  async function sair() {
    setMenuAberto(false);
    await logout();
    limpar?.();
    router.replace('/');
  }

  function navegar(rota: string) {
    setMenuAberto(false);
    router.navigate(rota as any);
  }

  return (
    <Tabs>
      <View style={{ flex: 1 }}>
        {/* CABEÇALHO */}
        {!esconder && (
          <View style={[
            styles.header,
            { paddingTop: insets.top + 10 }
          ]}>
            <Pressable
              style={styles.menuButton}
              onPress={() => setMenuAberto(true)}
            >
              <Text style={styles.menuIcon}>☰</Text>
            </Pressable>

            <Text style={styles.logo}>🍹 IDrink</Text>
          </View>
        )}

        {/* TELAS */}
        <TabSlot style={{ flex: 1 }} />
      </View>

      {/* REGISTRO DAS ROTAS - MENU OCULTO */}
      <TabList style={{ display: 'none' }}>
        <TabTrigger name="index" href="/" />
        <TabTrigger name="home" href="/explore" />
        <TabTrigger name="Bebidas" href="/Bebidas" />
        <TabTrigger name="Lanches" href="/Lanches" />
        <TabTrigger name="Pedidos" href="/Pedidos" />
        <TabTrigger name="Carrinho" href="/Carrinho" />
        <TabTrigger name="cadastro" href="/cadastro" />
      </TabList>

      {/* MENU LATERAL */}
      <Modal
        visible={menuAberto}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuAberto(false)}
      >
        <View style={styles.modalContainer}>
          <Pressable
            style={styles.fundo}
            onPress={() => setMenuAberto(false)}
          />

          <View style={[
            styles.menuLateral,
            {
              paddingTop: insets.top + 20,
              paddingBottom: insets.bottom + 20
            }
          ]}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuLogo}>🍹 IDrink</Text>

              <TouchableOpacity
                onPress={() => setMenuAberto(false)}
              >
                <Text style={styles.fechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.linha} />

            {OPCOES.map((item) => (
              <TouchableOpacity
                key={item.rota}
                style={[
                  styles.menuItem,
                  pathname === item.rota && styles.itemAtivo
                ]}
                onPress={() => navegar(item.rota)}
              >
                <Text style={styles.itemIcon}>
                  {item.icone}
                </Text>

                <Text style={styles.itemTexto}>
                  {item.nome}
                </Text>
              </TouchableOpacity>
            ))}

            <View style={{ flex: 1 }} />

            <View style={styles.linha} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={sair}
            
            >
              <Ionicons name="log-out-outline" size={24} color="#fff" />
              <Text style={styles.itemTexto}>Sair</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Tabs>
  );
}
const styles = StyleSheet.create({
  header: {
    backgroundColor: '#ff7a00',
    paddingHorizontal: 18,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },

  menuButton: {
    padding: 5,
  },

  menuIcon: {
    fontSize: 28,
    color: '#fff',
  },

  logo: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#fff',
  },

  modalContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  fundo: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },

  menuLateral: {
    width: '78%',
    maxWidth: 320,
    height: '100%',
    backgroundColor: '#ff7a00', // era '#fff'
    paddingHorizontal: 20,
  },

  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  menuLogo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#fff', // era '#ff7a00'
  },

  fechar: {
    fontSize: 25,
    color: '#fff', // era '#555'
  },

  linha: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.35)', // era '#eee'
    marginVertical: 15,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 15,
  },

  itemAtivo: {
    backgroundColor: 'rgba(255,255,255,0.25)', // era '#fff0e2'
  },

  itemIcon: {
    fontSize: 22,
  },

  itemTexto: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff', // era '#333'
  },
});