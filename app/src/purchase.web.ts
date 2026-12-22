// The web build is only for previews: there is no store.
import type { Store, StoreEvent } from './purchase';
export const PRODUCT_ID = 'full_machine';
export const openStore = async (_: (e: StoreEvent) => void): Promise<Store | null> => null;
