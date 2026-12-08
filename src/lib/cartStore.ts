import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { trackAddToCart } from '@/lib/analyticsClient';

export interface CartItem {
  id: string;
  title: string;
  brand?: string;
  category?: string;
  price: number;
  image_url: string;
  flavor?: string;
  weight_volume?: string;
  quantity: number;
}

type AddableCartProduct = {
  id: string;
  title: string;
  brand?: string | null;
  category?: string | null;
  price: number | string;
  image_url?: string | null;
  flavor?: string | null;
  weight_volume?: string | null;
};

interface CartStore {
  items: CartItem[];
  addItem: (product: AddableCartProduct) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  totalPrice: () => number;
  totalCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product) => {
        const currentItems = get().items;
        const existing = currentItems.find((item) => item.id === product.id);

        if (existing) {
          set({
            items: currentItems.map((item) =>
              item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            ),
          });
          trackAddToCart(
            {
              id: existing.id,
              title: existing.title,
              brand: existing.brand ?? product.brand,
              category: existing.category ?? product.category,
              price: existing.price,
              flavor: existing.flavor,
              weight_volume: existing.weight_volume,
            },
            1,
          );
        } else {
          const nextItem: CartItem = {
            id: product.id,
            title: product.title,
            brand: product.brand || undefined,
            category: product.category || undefined,
            price: Number(product.price),
            image_url: product.image_url || "/product-placeholder.svg",
            flavor: product.flavor || undefined,
            weight_volume: product.weight_volume || undefined,
            quantity: 1,
          };
          set({
            items: [...currentItems, nextItem],
          });
          trackAddToCart(nextItem, 1);
        }
      },
      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },
      updateQuantity: (id, delta) => {
        const target = delta > 0 ? get().items.find((item) => item.id === id) : undefined;
        set({
          items: get()
            .items.map((item) => {
              if (item.id === id) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : null;
              }
              return item;
            })
            .filter(Boolean) as CartItem[],
        });
        if (target && delta > 0) {
          trackAddToCart(target, delta);
        }
      },
      clearCart: () => set({ items: [] }),
      totalPrice: () =>
        get().items.reduce((total, item) => total + item.price * item.quantity, 0),
      totalCount: () =>
        get().items.reduce((total, item) => total + item.quantity, 0),
    }),
    {
      name: 'fitcore-cart-storage', // Foydalanuvchi sahifani yangilasa ham savatchasi o‘chib ketmaydi
    }
  )
);