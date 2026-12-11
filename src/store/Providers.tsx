"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { FALLBACK_SHOP } from "@/lib/shop";
import type { Settings } from "@/lib/types";
import { makeStore } from "./index";

const ShopContext = createContext<Settings>(FALLBACK_SHOP);

/** The shop's settings, for client components. */
export const useShop = () => useContext(ShopContext);

export function Providers({ shop, children }: { shop: Settings; children: ReactNode }) {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <ShopContext value={shop}>{children}</ShopContext>
    </Provider>
  );
}
