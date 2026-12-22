// One-time unlock through the App Store and Google Play. No server.
// The product must exist in both stores as a non-consumable with this id.
export const PRODUCT_ID = 'full_machine';

export type StoreEvent = { type: 'owned' } | { type: 'cancelled' } | { type: 'pending' } | { type: 'error' };
export type Store = {
  /** Price text from the store in the buyer's currency, or null when the store is unreachable. */
  price: string | null;
  buy: () => Promise<void>;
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
    if (p.productId !== PRODUCT_ID) return;
    if (p.purchaseState !== 'purchased') return onEvent({ type: 'pending' });
    onEvent({ type: 'owned' });
    // Google refunds purchases that are not finished within 3 days. A failure here is retried by sync() on the next launch.
    await iap.finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
  });
  const failed = iap.purchaseErrorListener((e) => onEvent({ type: iap.isUserCancelledError(e) ? 'cancelled' : 'error' }));

  const sync = async () => {
    const mine = (await iap.getAvailablePurchases()).filter((p) => p.productId === PRODUCT_ID && p.purchaseState === 'purchased');
    for (const p of mine) await iap.finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
    if (mine.length) onEvent({ type: 'owned' });
    return mine.length > 0;
  };

  let price: string | null = null;
  try {
    const found = await iap.fetchProducts({ skus: [PRODUCT_ID], type: 'in-app' });
    price = found?.[0]?.displayPrice ?? null;
    await sync();
  } catch {
    // Offline: the unlock already saved on the device still applies.
  }

  return {
    price,
    buy: async () => {
      await iap.requestPurchase({ request: { apple: { sku: PRODUCT_ID }, google: { skus: [PRODUCT_ID] } }, type: 'in-app' });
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
