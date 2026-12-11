import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { createCartSync } from "./cart-sync";
import { storeApi } from "./store-api";

/** One store per browser tab (see Providers), and a fresh one per test. */
export function makeStore() {
  const store = configureStore({
    reducer: { [storeApi.reducerPath]: storeApi.reducer },
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: createCartSync() } }).concat(storeApi.middleware),
  });
  // Lets the cart be read again when the shopper comes back to the tab.
  setupListeners(store.dispatch);
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
