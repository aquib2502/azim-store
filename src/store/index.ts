import { configureStore } from "@reduxjs/toolkit";
import { createCartSync } from "./cart-sync";
import { storeApi } from "./store-api";

/** One store per browser tab (see Providers), and a fresh one per test. */
export function makeStore() {
  return configureStore({
    reducer: { [storeApi.reducerPath]: storeApi.reducer },
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: createCartSync() } }).concat(storeApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
