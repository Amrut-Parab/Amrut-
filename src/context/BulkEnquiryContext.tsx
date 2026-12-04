import { createContext, useContext, useState, type ReactNode } from 'react';
import type { PackSize, Product } from '../data/catalog';

export interface BulkCartItem {
  productId: string;
  productName: string;
  slug: string;
  image: string;
  quantityKg: PackSize;
}

interface BulkEnquiryContextValue {
  items: BulkCartItem[];
  quickProduct: { product: Product; initialPack: PackSize } | null;
  addItem: (product: Product, quantityKg: PackSize) => void;
  updateItemPack: (productId: string, quantityKg: PackSize) => void;
  removeItem: (productId: string) => void;
  clearItems: () => void;
  openQuickEnquiry: (product: Product, initialPack?: PackSize) => void;
  closeQuickEnquiry: () => void;
}

const BulkEnquiryContext = createContext<BulkEnquiryContextValue | null>(null);

export function BulkEnquiryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BulkCartItem[]>([]);
  const [quickProduct, setQuickProduct] = useState<{ product: Product; initialPack: PackSize } | null>(null);

  const addItem = (product: Product, quantityKg: PackSize) => {
    setItems((prev) => {
      const exists = prev.find((entry) => entry.productId === product.id);
      if (exists) {
        return prev.map((entry) =>
          entry.productId === product.id ? { ...entry, quantityKg } : entry,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          slug: product.slug,
          image: product.image,
          quantityKg,
        },
      ];
    });
  };

  const updateItemPack = (productId: string, quantityKg: PackSize) => {
    setItems((prev) =>
      prev.map((entry) => (entry.productId === productId ? { ...entry, quantityKg } : entry)),
    );
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((entry) => entry.productId !== productId));
  };

  const clearItems = () => setItems([]);

  const openQuickEnquiry = (product: Product, initialPack: PackSize = '10 kg') => {
    setQuickProduct({ product, initialPack });
  };

  const closeQuickEnquiry = () => setQuickProduct(null);

  return (
    <BulkEnquiryContext.Provider
      value={{
        items,
        quickProduct,
        addItem,
        updateItemPack,
        removeItem,
        clearItems,
        openQuickEnquiry,
        closeQuickEnquiry,
      }}
    >
      {children}
    </BulkEnquiryContext.Provider>
  );
}

export function useBulkEnquiry() {
  const ctx = useContext(BulkEnquiryContext);
  if (!ctx) {
    throw new Error('useBulkEnquiry must be used within BulkEnquiryProvider');
  }
  return ctx;
}
