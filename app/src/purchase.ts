// Theme purchases through the App Store and Google Play. No server.
// Every id in PRODUCTS (themes.ts) must exist in both stores as a non-consumable.
import { PRODUCTS } from './themes';

export type StoreEvent = { type: 'owned'; product: string } | { type: 'cancelled' } | { type: 'pending' } | { type: 'error' };
export type Store = {
  /** Price text by product, in the buyer's currency. */
  prices: Record<string, string>;
  buy: (product: string) => Promise<void>;
  /** Resolves to whether anything was found. */
  restore: () => Promise<boolean>;
  close: () => void;
};

type Iap = typeof import('expo-iap');

export async function openStore(onEvent: (e: StoreEvent) => void): Promise<Store | null> {
  let iap: Iap;
  try {
    // Missing in Expo Go, where this throws and the app runs without a store.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    iap = require('expo-iap');
    await iap.initConnection();
  } catch {
    return null;
  }

  const updated = iap.purchaseUpdatedListener(async (p) => {
    if (!PRODUCTS.includes(p.productId)) return;
    if (p.purchaseState !== 'purchased') return onEvent({ type: 'pending' });
    onEvent({ type: 'owned', product: p.productId });
    // Google refunds purchases that are not finished within 3 days. A failure here is retried by sync() on the next launch.
    await iap.finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
  });
  const failed = iap.purchaseErrorListener((e) => onEvent({ type: iap.isUserCancelledError(e) ? 'cancelled' : 'error' }));

  const sync = async () => {
    const mine = (await iap.getAvailablePurchases()).filter((p) => PRODUCTS.includes(p.productId) && p.purchaseState === 'purchased');
    for (const p of mine) {
      onEvent({ type: 'owned', product: p.productId });
      await iap.finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
    }
    return mine.length > 0;
  };

  const prices: Record<string, string> = {};
  try {
    for (const p of (await iap.fetchProducts({ skus: PRODUCTS, type: 'in-app' })) ?? []) prices[p.id] = p.displayPrice;
    await sync();
  } catch {
    // Offline: themes already saved on the device still work.
  }

  return {
    prices,
    buy: async (product) => {
      await iap.requestPurchase({ request: { apple: { sku: product }, google: { skus: [product] } }, type: 'in-app' });
    },
    restore: async () => {
      await iap.restorePurchases();
      return sync();
    },
    close: () => {
      updated.remove();
      failed.remove();
      iap.endConnection().catch(() => {});
    },
  };
}
