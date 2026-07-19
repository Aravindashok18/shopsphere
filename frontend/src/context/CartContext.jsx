import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import client from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [] });
      return;
    }
    const res = await client.get('/cart');
    setCart(res.data.cart);
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  async function addItem(productId, quantity = 1) {
    const res = await client.post('/cart/items', { productId, quantity });
    setCart(res.data.cart);
  }

  async function updateItem(productId, quantity) {
    const res = await client.put(`/cart/items/${productId}`, { quantity });
    setCart(res.data.cart);
  }

  async function removeItem(productId) {
    const res = await client.delete(`/cart/items/${productId}`);
    setCart(res.data.cart);
  }

  const total = cart.items.reduce((sum, item) => sum + item.priceAtAdd * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, total, addItem, updateItem, removeItem, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
