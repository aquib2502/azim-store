import { storeApi, type AddRequest, type AddResult } from "./store-api";
import type { AppStore } from "./index";

/** Adds to a line, up to `max`. Rejects with the request's error. */
export const addToCart = (dispatch: AppStore["dispatch"], request: AddRequest): Promise<AddResult> =>
  dispatch(storeApi.endpoints.addCartLine.initiate(request)).unwrap();
