import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cartAPI } from '@/services/api';
import { CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  total: number;
  isLoading: boolean;
  error: string | null;
}

interface CartActions {
  getCart: () => Promise<void>;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  setLoading: (loading: boolean) => void;
  clearError: () => void;
}

type CartStore = CartState & CartActions;

export const useCartStore = create<CartStore>()(
  persist(
    (set, _get) => ({
      // State
      items: [],
      total: 0,
      isLoading: false,
      error: null,

      // Actions
      getCart: async () => {
        set({ isLoading: true, error: null });
        try {
          const cart = await cartAPI.getCart();
          // Transform API CartItem to our CartItem type
          const transformedItems: CartItem[] = cart.items.map(item => ({
            productId: item.product.id,
            quantity: item.quantity
          }));
          set({
            items: transformedItems,
            total: cart.total || 0,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.error?.message || 'Failed to load cart',
          });
        }
      },

      addToCart: async (productId: string, quantity: number) => {
        set({ isLoading: true, error: null });
        try {
          await cartAPI.addToCart(productId, quantity);
          // Refresh cart after adding item
          const cart = await cartAPI.getCart();
          // Transform API CartItem to our CartItem type
          const transformedItems: CartItem[] = cart.items.map(item => ({
            productId: item.product.id,
            quantity: item.quantity
          }));
          set({
            items: transformedItems,
            total: cart.total || 0,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.error?.message || 'Failed to add item to cart',
          });
          throw error;
        }
      },

      updateQuantity: (productId: string, quantity: number) => {
        set((state) => {
          const updatedItems = state.items.map(item =>
            item.productId === productId ? { ...item, quantity } : item
          );
          const total = updatedItems.reduce((sum, item) => sum + (item.quantity * 29.99), 0);
          return { items: updatedItems, total };
        });
      },

      removeFromCart: (productId: string) => {
        set((state) => {
          const updatedItems = state.items.filter(item => item.productId !== productId);
          const total = updatedItems.reduce((sum, item) => sum + (item.quantity * 29.99), 0);
          return { items: updatedItems, total };
        });
      },

      clearCart: () => {
        set({ items: [], total: 0 });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        items: state.items,
        total: state.total,
      }),
    }
  )
);
