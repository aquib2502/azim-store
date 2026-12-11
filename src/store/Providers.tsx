"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { FALLBACK_SHOP } from "@/lib/shop";
import type { Settings } from "@/lib/types";
import { makeStore } from "./index";

const ShopContext = createContext<Settings>(FALLBACK_SHOP);

const SiteUrlContext = createContext("");

/** The shop's settings, for client components. */
export const useShop = () => useContext(ShopContext);
/** This store's public address (SITE_URL), for links that leave the site. */
export const useSiteUrl = () => useContext(SiteUrlContext);

export function Providers({ shop, siteUrl, children }: { shop: Settings; siteUrl: string; children: ReactNode }) {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <ShopContext value={shop}>
        <SiteUrlContext value={siteUrl}>{children}</SiteUrlContext>
      </ShopContext>
    </Provider>
  );
}
