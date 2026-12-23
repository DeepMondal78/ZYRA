"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface CartItem {
  id?: string | number;
  title?: string;
  name?: string;
  price: string | number;
  img?: string;
  [key: string]: unknown;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: CartItem) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  totalPrice: number;
  cartCount: number;
  isCartOpen: boolean;
  setIsCartOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isCheckoutOpen: boolean;
  openCheckout: (product?: CartItem | null) => void;
  closeCheckout: () => void;
  selectedProduct: CartItem | null;
  setSelectedProduct: React.Dispatch<React.SetStateAction<CartItem | null>>;
  isAuthenticated: boolean;
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
  isLoginOpen: boolean;
  setIsLoginOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const getCartStorageKey = () => {
  if (typeof window === "undefined") return "zyra_cart_guest";
  const token = localStorage.getItem("zyra_token");
  if (!token) return "zyra_cart_guest";

  try {
    const rawUser = localStorage.getItem("zyra_user");
    const user = rawUser ? JSON.parse(rawUser) : null;
    const userKey = user?._id || user?.id || user?.email;
    return userKey ? `zyra_cart_${userKey}` : "zyra_cart_auth";
  } catch {
    return "zyra_cart_auth";
  }
};

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartKey, setCartKey] = useState<string>("zyra_cart_guest");
  const [hasHydrated, setHasHydrated] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<CartItem | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoginOpen, setIsLoginOpen] = useState<boolean>(false);

  useEffect(() => {
    const token = localStorage.getItem("zyra_token");
    setIsAuthenticated(!!token);
  }, []);

  useEffect(() => {
    const syncCartForUser = () => {
      const key = getCartStorageKey();
      setCartKey(key);
      try {
        const saved = localStorage.getItem(key);
        setCart(saved ? JSON.parse(saved) : []);
      } catch {
        setCart([]);
      }
      setHasHydrated(true);
    };

    syncCartForUser();
    window.addEventListener("storage", syncCartForUser);
    return () => window.removeEventListener("storage", syncCartForUser);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!hasHydrated) return;
    try {
      localStorage.setItem(cartKey, JSON.stringify(cart));
    } catch (err) {
      console.error("Failed to save cart:", err);
    }
  }, [cart, cartKey, hasHydrated]);

  const requireAuth = () => {
    const token = localStorage.getItem("zyra_token");
    if (!isAuthenticated && !token) {
      setIsLoginOpen(true);
      return false;
    }
    return true;
  };

  const addToCart = (product: CartItem) => {
    if (!requireAuth()) return;
    setCart((prev) => [...prev, product]);
  };

  const removeFromCart = (index: number) => {
    if (!requireAuth()) return;
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCart([]);
    try {
      localStorage.removeItem(cartKey);
    } catch {
      // ignore storage errors
    }
  };

  const cartCount = cart.length;

  const totalPrice = cart.reduce((total, item) => {
    const price =
      typeof item.price === "string"
        ? Number(item.price.replace(/[^0-9.-]+/g, ""))
        : Number(item.price);
    return total + price;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        totalPrice,
        cartCount,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        selectedProduct,
        setSelectedProduct,
        isAuthenticated,
        setIsAuthenticated,
        isLoginOpen,
        setIsLoginOpen,
        openCheckout: (product: CartItem | null = null) => {
          if (!requireAuth()) return;
          setSelectedProduct(product);
          setIsCheckoutOpen(true);
        },
        closeCheckout: () => {
          setIsCheckoutOpen(false);
          setTimeout(() => setSelectedProduct(null), 300);
        },
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};