import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { Platform } from 'react-native';

// RevenueCat wiring for iOS and Android. Keys are public SDK keys (not secrets) and come from env.
// Configure in RevenueCat: entitlement "explorer", one non-consumable "lifetime" product attached to the default offering.
const KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
export const ENTITLEMENT_ID = 'explorer';
export const purchasesConfigured = !!KEY;
export const purchasesSupported = true;

let configured = false;
export async function initPurchases(userId: string | null) {
  if (!KEY) return;
  if (!configured) { Purchases.configure({ apiKey: KEY, appUserID: userId ?? undefined }); configured = true; return; }
  if (userId) await Purchases.logIn(userId); else await Purchases.logOut().catch(() => {});
}

export type Offer = { pkg: PurchasesPackage; price: string; title: string };
export async function getOffer(): Promise<Offer | null> {
  if (!KEY) return null;
  const o = await Purchases.getOfferings();
  const pkg = o.current?.lifetime ?? o.current?.availablePackages[0];
  return pkg ? { pkg, price: pkg.product.priceString, title: pkg.product.title } : null;
}
export async function buy(offer: Offer): Promise<boolean> {
  const { customerInfo } = await Purchases.purchasePackage(offer.pkg);
  return !!customerInfo.entitlements.active[ENTITLEMENT_ID];
}
export async function restore(): Promise<boolean> {
  const info = await Purchases.restorePurchases();
  return !!info.entitlements.active[ENTITLEMENT_ID];
}
export async function nativeEntitled(): Promise<boolean> {
  if (!KEY) return false;
  const info = await Purchases.getCustomerInfo();
  return !!info.entitlements.active[ENTITLEMENT_ID];
}
