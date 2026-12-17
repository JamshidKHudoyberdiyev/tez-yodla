/**
 * Statistika dashboardi uchun (faqat egasi): foydalanuvchilar va progressdan umumiy sonlar.
 * Himoya: `x-stats-token` sarlavhasining SHA-256 xeshi TOKEN_HASH ga teng bo'lishi kerak.
 * Kalitning o'zi faqat egasining kompyuterida (supabase/functions/.env, git'ga kirmaydi); bu yerda faqat xeshi —
 * xeshdan kalitni tiklab bo'lmaydi, shuning uchun Supabase'ga sir yozish shart emas.
 * Email, telefon va so'zlar ro'yxati qaytarilmaydi — faqat birinchi ism, kirish usuli, sanalar va sonlar.
 *
 * Yuklash: npx supabase functions deploy admin-stats --project-ref kkhxlxxfdyyqkgpvsuyc --use-api --no-verify-jwt
 */
import { createClient } from 'npm:@supabase/supabase-js@2';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const TOKEN_HASH = '4309da6f68a523dc08661bc70a74105fdf58d5aeda07f4b2d0b89b8a46a3dab0';

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Vaqt bo'yicha teng solishtirish (kalitni taxmin qilib topishga qarshi) */
function same(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

type Card = { state?: string };
type DayLog = { newLearned?: number; reviewed?: number; verbs?: number };

Deno.serve(async (req) => {
  if (!same(await sha256(req.headers.get('x-stats-token') ?? ''), TOKEN_HASH)) return json({ error: 'unauthorized' }, 401);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1) Hisoblar
  const users: Record<string, unknown>[] = [];
  const byId = new Map<string, Record<string, unknown>>();
  for (let page = 1; page < 100; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return json({ error: 'users', message: error.message }, 500);
    for (const u of data.users) {
      const meta = (u.user_metadata ?? {}) as Record<string, string>;
      const full = meta.full_name || meta.name || '';
      const row: Record<string, unknown> = {
        id: u.id.slice(0, 8),
        name: full.trim().split(/\s+/)[0] ?? '',
        provider: meta.provider === 'telegram' || u.email?.endsWith('@telegram.tezyodla.app') ? 'telegram' : (u.app_metadata?.provider ?? 'other'),
        created: u.created_at,
        lastSignIn: u.last_sign_in_at ?? null,
        hasProgress: false,
      };
      users.push(row);
      byId.set(u.id, row);
    }
    if (data.users.length < 1000) break;
  }

  // 2) Progress (har foydalanuvchida bitta qator)
  for (let from = 0; from < 100000; from += 500) {
    const { data, error } = await admin.from('progress').select('user_id, updated_at, data').range(from, from + 499);
    if (error) return json({ error: 'progress', message: error.message }, 500);
    for (const p of data ?? []) {
      const row = byId.get(p.user_id);
      if (!row) continue;
      const s = (p.data ?? {}) as Record<string, unknown>;
      const cards = Object.values((s.cards ?? {}) as Record<string, Card>);
      const verbs = Object.values((s.verbs ?? {}) as Record<string, Card>);
      const log = (s.log ?? {}) as Record<string, DayLog>;
      const days: [number, number, number][] = Object.entries(log)
        .map(([d, l]) => [Number(d), (l.newLearned ?? 0) + (l.verbs ?? 0), l.reviewed ?? 0] as [number, number, number])
        .filter(([d, n, r]) => Number.isFinite(d) && n + r > 0)
        .sort((a, b) => a[0] - b[0]);
      Object.assign(row, {
        hasProgress: true,
        updated: p.updated_at,
        onboarded: !!s.onboarded,
        level: s.level ?? null,
        dailyNew: s.dailyNew ?? null,
        decks: Array.isArray(s.activeDecks) ? s.activeDecks : [],
        words: cards.filter((c) => c.state && c.state !== 'new').length,
        mastered: cards.filter((c) => c.state === 'mastered').length,
        verbs: verbs.filter((c) => c.state && c.state !== 'new').length,
        doneDays: Array.isArray(s.doneDays) ? (s.doneDays as number[]).slice(-120) : [],
        days: days.slice(-120), // [kun raqami, yangi o'rganilgan, takrorlangan]
      });
    }
    if ((data ?? []).length < 500) break;
  }

  return json({ generatedAt: new Date().toISOString(), users });
});
