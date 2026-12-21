// The website never sells the unlock: Apple and Google require digital unlocks in the apps to use their
// own purchase systems. The web simply honours the entitlement stored in Supabase and points people to the app.
export const ENTITLEMENT_ID = 'explorer';
export const purchasesConfigured = false;
export const purchasesSupported = false;
export type Offer = { price: string; title: string };
export async function initPurchases(_userId: string | null) {}
export async function getOffer(): Promise<Offer | null> { return null; }
export async function buy(_o: Offer): Promise<boolean> { return false; }
export async function restore(): Promise<boolean> { return false; }
export async function nativeEntitled(): Promise<boolean> { return false; }
