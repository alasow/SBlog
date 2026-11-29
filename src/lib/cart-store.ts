import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  courseId: number;
  title: string;
  price: number; // cents
};

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (courseId: number) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (item) => {
        if (get().items.some(i => i.courseId === item.courseId)) return;
        set(state => ({ items: [...state.items, item] }));
      },

      remove: (courseId) =>
        set(state => ({
          items: state.items.filter(i => i.courseId !== courseId),
        })),

      clear: () => set({ items: [] }),
    }),
    {
      name: "sarmad-cart",
    }
  )
);
