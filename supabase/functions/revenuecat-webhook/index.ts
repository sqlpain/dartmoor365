// Supabase Edge Function: receives RevenueCat webhooks and keeps public.entitlements in step.
// Deploy:  supabase functions deploy revenuecat-webhook --no-verify-jwt
// Secrets: supabase secrets set REVENUECAT_WEBHOOK_AUTH=<long random string>
// In RevenueCat > Integrations > Webhooks set the URL to
//   https://<project-ref>.supabase.co/functions/v1/revenuecat-webhook
// and "Authorization header value" to the same string. SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ENTITLEMENT = 'explorer'; // RevenueCat entitlement identifier
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ENDING = new Set(['EXPIRATION', 'REFUND']);

Deno.serve(async (req) => {
  const secret = Deno.env.get('REVENUECAT_WEBHOOK_AUTH');
  if (!secret || req.headers.get('Authorization') !== secret) return new Response('unauthorized', { status: 401 });
  const { event } = await req.json().catch(() => ({ event: null }));
  if (!event) return new Response('bad request', { status: 400 });

  // The app logs in to RevenueCat with the Supabase user id, so app_user_id is that uuid.
  const ids: string[] = [event.app_user_id, event.original_app_user_id, ...(event.aliases ?? [])].filter((x) => typeof x === 'string' && UUID.test(x));
  const userId = ids[0];
  const entitled: string[] = event.entitlement_ids ?? (event.entitlement_id ? [event.entitlement_id] : []);
  if (!userId || !entitled.includes(ENTITLEMENT)) return new Response('ignored', { status: 200 });

  const active = !ENDING.has(event.type);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { error } = await db.from('entitlements').upsert({
    user_id: userId, entitlement: ENTITLEMENT, active, source: 'revenuecat',
    product_id: event.product_id ?? null, store: event.store ?? null,
    expires_at: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
    updated_at: new Date().toISOString(),
  });
  if (error) { console.error(error); return new Response('db error', { status: 500 }); }
  return new Response('ok', { status: 200 });
});
