import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useCart } from '../contexts/CartContext';

const categories = [];
const CATEGORY_ORDER = ['MEAL', 'SNACKS', 'DRINKS', 'BISCUIT'];

export default function Homepage() {
  const router = useRouter();
  const { cartItems, addToCart, updateQuantity, getTotal, clearCart } = useCart();
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showBuyConfirm, setShowBuyConfirm] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [orderId, setOrderId] = useState(1);
  const [selectedCombo, setSelectedCombo] = useState(null);
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [combos, setCombos] = useState([]);

  const BASE_URL = 'http://192.168.1.5:4000';

  const getImageSrc = (img) => {
    try {
      if (!img) return fallback;
      if (typeof img === 'string') {
        if (img.startsWith('http://') || img.startsWith('https://')) return { uri: img };
        if (img.startsWith('/')) return { uri: `${BASE_URL}${img}` };
        return { uri: `${BASE_URL}/images/${img}` };
      }
      return null;
    } catch (_) {
      return null;
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const raw = await AsyncStorage.getItem('currentUser');
        if (raw) {
          const parsed = JSON.parse(raw);
          setUser(parsed);
          // Refresh latest balance from backend
          if (parsed?.id) {
            const res = await fetch(`${BASE_URL}/students/${parsed.id}`);
            if (res.ok) {
              const data = await res.json();
              if (data?.student) {
                setUser(data.student);
                await AsyncStorage.setItem('currentUser', JSON.stringify(data.student));
              }
            }
          }
        }
      } catch {}
    };
    const loadItems = async () => {
      try {
        const res = await fetch(`${BASE_URL}/items`);
        if (!res.ok) return;
        const data = await res.json();
        setItems(Array.isArray(data?.items) ? data.items : []);
      } catch {}
    };
    const loadCombos = async () => {
      try {
        const res = await fetch(`${BASE_URL}/combos`);
        if (!res.ok) return;
        const data = await res.json();
        setCombos(Array.isArray(data?.combos) ? data.combos : []);
      } catch {}
    };
    loadUser();
    loadItems();
    loadCombos();
  }, []);

  const handleComboClick = (combo) => {
    setSelectedCombo(combo);
    setShowConfirmDialog(true);
  };

  const handleConfirmOrder = () => {
    if (selectedCombo) {
      addToCart(selectedCombo);
    }
    setShowConfirmDialog(false);
    setSelectedCombo(null);
  };

  const handleCancelOrder = () => {
    setShowConfirmDialog(false);
    setSelectedCombo(null);
  };

  const handleBuyClick = () => {
    setShowBuyConfirm(true);
  };

  const handleConfirmBuy = () => {
    setShowCart(false);
    setShowBuyConfirm(false);
    setShowReceipt(true);
    setOrderId(prev => prev + 1);
    clearCart(); // Clear cart after successful purchase
  };

  const handleCancelBuy = () => {
    setShowBuyConfirm(false);
  };

  const handleCloseReceipt = () => {
    setShowReceipt(false);
  };

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.currencyDisplay}>
          <Text style={styles.currencyIcon}>C</Text>
          <Text style={styles.pesoSign}>₱</Text>
          <Text style={styles.balanceAmount}>{user ? Number(user.balance ?? 0) : 0}</Text>
        </View>
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity style={styles.userButton} onPress={() => setShowUserProfile(true)}>
            <Text style={styles.userIcon}>👤</Text>
            <Text style={styles.userText}>{user ? user.name : 'USER'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* User Profile Modal */}
      <Modal
        visible={showUserProfile}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowUserProfile(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.profileModal}>
            <View style={styles.profilePicture}>
              <Image source={require('../assets/images/profile.png')} style={styles.profileImage} />
            </View>
            <Text style={styles.userName}>{user ? user.name : 'User'}</Text>
            <Text style={styles.userBalance}>BALANCE: ₱ {user ? Number(user.balance ?? 0) : 0}</Text>
            
            
            <TouchableOpacity style={styles.logoutButton} onPress={async () => {
              setShowUserProfile(false);
              await AsyncStorage.removeItem('currentUser');
              router.push('/');
            }}>
              <Text style={styles.logoutButtonText}>LOG OUT</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowUserProfile(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Cart Modal */}
      <Modal
        visible={showCart}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCart(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.cartModal}>
            <Text style={styles.cartTitle}>CART</Text>
            
            <ScrollView style={styles.cartItemsContainer}>
              {cartItems.length > 0 ? (
                cartItems.map((item) => (
                  <View key={item.id} style={styles.cartItem}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemPrice}>₱ {item.price}</Text>
                    </View>
                    
                    <Image source={item.image} style={styles.itemImage} />
                    
                    <View style={styles.quantityContainer}>
                      <View style={styles.quantityBadge}>
                        <Text style={styles.quantityText}>{item.quantity}</Text>
                      </View>
                      
                      <View style={styles.quantityButtons}>
                        <TouchableOpacity 
                          style={styles.quantityButton}
                          onPress={() => updateQuantity(item.id, -1)}
                        >
                          <Text style={styles.quantityButtonText}>–</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.quantityButton}
                          onPress={() => updateQuantity(item.id, 1)}
                        >
                          <Text style={styles.quantityButtonText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.emptyCart}>
                  <Text style={styles.emptyCartText}>No items in cart</Text>
                </View>
              )}
            </ScrollView>
            
            <View style={styles.cartFooter}>
              <Text style={styles.totalText}>TOTAL: ₱ {getTotal()}</Text>
              <TouchableOpacity 
                style={[styles.buyButton, cartItems.length === 0 && styles.buyButtonDisabled]} 
                onPress={handleBuyClick}
                disabled={cartItems.length === 0}
              >
                <Text style={styles.buyButtonText}>BUY</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowCart(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Buy Confirmation Dialog */}
      <Modal
        visible={showBuyConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelBuy}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmDialog}>
            <Text style={styles.confirmTitle}>Are you sure you want to buy this?</Text>
            <Text style={styles.confirmSubtitle}>Total: ₱ {getTotal()}</Text>
            
            <View style={styles.confirmButtons}>
              <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmBuy}>
                <Text style={styles.confirmButtonText}>CONFIRM</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancelBuy}>
                <Text style={styles.cancelButtonText}>CANCEL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Receipt Modal */}
      <Modal
        visible={showReceipt}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCloseReceipt}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.receiptModal}>
            <Text style={styles.receiptTitle}>ORDERED</Text>
            
            <View style={styles.receiptContent}>
              <View style={styles.receiptLeft}>
                <View style={styles.receiptHeader}>
                  <Text style={styles.receiptHeaderText}>ORDERED</Text>
                  <Text style={styles.receiptHeaderText}>PRICE</Text>
                </View>
                
                <View style={styles.receiptItems}>
                  <Text style={styles.receiptItem}>FRIED RICE</Text>
                  <Text style={styles.receiptPrice}>50</Text>
                </View>
                <View style={styles.receiptItems}>
                  <Text style={styles.receiptItem}>PORK CHOP</Text>
                  <Text style={styles.receiptPrice}>50</Text>
                </View>
                <View style={styles.receiptItems}>
                  <Text style={styles.receiptItem}>NATURE SPRING 100ml</Text>
                  <Text style={styles.receiptPrice}>50</Text>
                </View>
                
                <View style={styles.receiptTotal}>
                  <Text style={styles.receiptTotalText}>TOTAL: 150</Text>
                </View>
              </View>
              
              <View style={styles.receiptRight}>
                <Text style={styles.receiptHeaderText}>SCREENSHOT</Text>
                <View style={styles.orderIdBox}>
                  <Text style={styles.orderIdLabel}>ORDER ID:</Text>
                  <Text style={styles.orderIdNumber}>{String(orderId).padStart(3, '0')}</Text>
                </View>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={handleCloseReceipt}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Confirmation Dialog */}
      <Modal
        visible={showConfirmDialog}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelOrder}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmDialog}>
            <Text style={styles.confirmTitle}>Add to Cart?</Text>
            {selectedCombo && (
              <View style={styles.confirmItem}>
                <Image source={selectedCombo.image} style={styles.confirmItemImage} />
                <View style={styles.confirmItemInfo}>
                  <Text style={styles.confirmItemName}>{selectedCombo.name}</Text>
                  <Text style={styles.confirmItemPrice}>₱ {selectedCombo.price}</Text>
                </View>
              </View>
            )}
            
            <View style={styles.confirmButtons}>
              <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmOrder}>
                <Text style={styles.confirmButtonText}>CONFIRM</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancelOrder}>
                <Text style={styles.cancelButtonText}>CANCEL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.snsu}><Text style={styles.snsuBold}>SNSU</Text> <Text style={styles.canteen}>CANTEEN</Text></Text>
          <Text style={styles.subtitle}>Surigao Del Norte State University Canteen</Text>
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search Food..."
              placeholderTextColor="#39FF14"
            />
          </View>
        </View>
        <Image source={require('../assets/images/snsu.png')} style={styles.foodImage} />
      </View>

      {/* Categories removed (dynamic items only) */}

      {/* Items grouped by category */}
      {CATEGORY_ORDER.map((cat) => {
        const list = items.filter((it) => it.category === cat);
        if (list.length === 0) return null;
        return (
          <View key={cat}>
            <Text style={styles.sectionTitle}>{cat}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.comboScroll} contentContainerStyle={{ paddingHorizontal: 10 }}>
              {list.map((it) => (
                <TouchableOpacity key={it.id} style={styles.comboBox} onPress={() => handleComboClick({ id: it.id, name: it.name, price: it.price, image: getImageSrc(it.image) })}>
                  {getImageSrc(it.image) ? (
                    <Image source={getImageSrc(it.image)} style={styles.comboImage} />
                  ) : (
                    <View style={[styles.comboImage, { backgroundColor: '#eee' }]} />
                  )}
                  <Text style={styles.comboLabel}>{it.name}</Text>
                  <Text style={styles.comboPrice}>₱{it.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        );
      })}

      <Text style={styles.sectionTitle}>COMBO MEAL</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.comboScroll} contentContainerStyle={{ paddingHorizontal: 10 }}>
        {combos.map((cb) => (
          <TouchableOpacity key={cb.id} style={styles.comboBox} onPress={() => handleComboClick({ id: cb.id, name: cb.name, price: cb.price, image: getImageSrc(cb.image) })}>
            {getImageSrc(cb.image) ? (
              <Image source={getImageSrc(cb.image)} style={styles.comboImage} />
            ) : (
              <View style={[styles.comboImage, { backgroundColor: '#eee' }]} />
            )}
            <Text style={styles.comboLabel}>{cb.name}</Text>
            <Text style={styles.comboPrice}>₱{cb.price}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Floating Cart Button */}
      <TouchableOpacity
        style={styles.fabCartButton}
        onPress={() => setShowCart(true)}
        accessibilityLabel="Open Cart"
      >
        <Ionicons name="cart" size={24} color="#39FF14" />
        {cartItems.length > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Footer */}
      <Text style={styles.footer}>SURIGAO DEL NORTE STATE UNIVERSITY</Text>
    </View>
  );
}

const { width } = Dimensions.get('window');
const boxSize = width / 4.5;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 0,
    paddingBottom: 20,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 36,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  currencyDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 120,
  },
  currencyIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFD700',
    backgroundColor: '#e8f5e8',
    borderRadius: 10,
    width: 20,
    height: 20,
    textAlign: 'center',
    marginRight: 8,
  },
  pesoSign: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#39FF14',
    marginRight: 4,
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  userButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#39FF14',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  userIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  userText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fabCartButton: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    borderColor: '#39FF14',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cartBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF3333',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  header: {
    backgroundColor: '#39FF14',
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 24,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  snsu: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 0,
  },
  snsuBold: {
    color: '#CFFF04',
    fontWeight: 'bold',
  },
  canteen: {
    fontStyle: 'italic',
    color: '#fff',
    fontWeight: '300',
  },
  subtitle: {
    color: '#3ad13a',
    fontSize: 12,
    marginBottom: 10,
    marginLeft: 2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 30,
    paddingHorizontal: 16,
    marginTop: 8,
    height: 48,
    width: width * 0.7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    fontSize: 22,
    color: '#39FF14',
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 18,
    color: '#39FF14',
  },
  foodImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginLeft: 8,
    marginTop: 8,
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: '#eee',
  },
  categoryScroll: {
    marginTop: 16,
    maxHeight: boxSize + 30,
  },
  categoryBox: {
    width: boxSize,
    height: boxSize + 20,
    backgroundColor: '#eaffea',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryImage: {
    width: boxSize * 0.7,
    height: boxSize * 0.7,
    borderRadius: boxSize * 0.35,
    marginBottom: 6,
    backgroundColor: '#fff',
  },
  categoryLabel: {
    color: '#39FF14',
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
  },
  sectionTitle: {
    color: '#39FF14',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 18,
    marginTop: 10,
    marginBottom: 2,
  },
  comboScroll: {
    marginTop: 6,
    maxHeight: boxSize + 40,
  },
  comboBox: {
    width: boxSize + 10,
    height: boxSize + 40,
    backgroundColor: '#f6fff6',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  comboImage: {
    width: boxSize * 0.7,
    height: boxSize * 0.7,
    borderRadius: boxSize * 0.35,
    marginBottom: 6,
    backgroundColor: '#fff',
  },
  comboLabel: {
    color: '#111',
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
  },
  comboPrice: {
    color: '#39FF14',
    fontWeight: 'bold',
    fontSize: 13,
    marginTop: 2,
  },
  footer: {
    textAlign: 'center',
    color: '#ccc',
    fontWeight: 'bold',
    fontSize: 13,
    paddingVertical: 20,
    opacity: 0.7,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  profileModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  profilePicture: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#39FF14',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  userBalance: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  logoutButton: {
    backgroundColor: '#FF3333',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 5,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#333',
  },
  cartModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  cartTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  cartItemsContainer: {
    width: '100%',
    maxHeight: 300,
    marginBottom: 20,
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemInfo: {
    flex: 1,
    marginRight: 10,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  itemPrice: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#eee',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  quantityBadge: {
    backgroundColor: '#39FF14',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  quantityText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  quantityButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    backgroundColor: '#39FF14',
    borderRadius: 10,
    width: 25,
    height: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  quantityButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cartFooter: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  buyButton: {
    backgroundColor: '#39FF14',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  buyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buyButtonDisabled: {
    opacity: 0.5,
  },
  emptyCart: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyCartText: {
    fontSize: 18,
    color: '#666',
  },
  confirmDialog: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  confirmSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  confirmItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  confirmItemImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  confirmItemInfo: {
    flex: 1,
  },
  confirmItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  confirmItemPrice: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  confirmButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 15,
  },
  confirmButton: {
    backgroundColor: '#39FF14',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    width: '40%',
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    includeFontPadding: false,
  },
  cancelButton: {
    backgroundColor: '#FF3333',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    width: '40%',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    includeFontPadding: false,
  },
  receiptModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  receiptTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  receiptContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  receiptLeft: {
    flex: 1,
    marginRight: 10,
  },
  receiptRight: {
    flex: 1,
    alignItems: 'center',
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
  },
  receiptHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  receiptItems: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  receiptItem: {
    fontSize: 15,
    color: '#555',
  },
  receiptPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  receiptTotal: {
    width: '100%',
    alignItems: 'flex-end',
    marginTop: 10,
  },
  receiptTotalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  orderIdBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  orderIdLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 5,
  },
  orderIdNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});
