const VISITOR_REVEAL_THRESHOLD = 500;
const VISITOR_KEY = 'visitors_total';

const BOT_UA_RE =
  /bot|crawler|spider|headless|lighthouse|gtmetrix|bingpreview|slurp|duckduckbot|yandex|baiduspider|facebookexternalhit|whatsapp|telegrambot|uptime|pingdom|curl\/|wget\/|python-requests|go-http-client|node-fetch|axios\//i;

function isBot(ua) {
  if (!ua || ua.length < 12) return true;
  return BOT_UA_RE.test(ua);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env && env.DB;
  if (!db) {
    return Response.json(
      { ok: false, count: 0, visible: false, threshold: VISITOR_REVEAL_THRESHOLD },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    if (isBot(request.headers.get('user-agent') || '')) {
      const row = await db
        .prepare('SELECT value FROM site_counters WHERE key = ?')
        .bind(VISITOR_KEY)
        .first();
      const count = Number((row && row.value) || 0);
      return Response.json(
        { ok: true, count, visible: count >= VISITOR_REVEAL_THRESHOLD, threshold: VISITOR_REVEAL_THRESHOLD, skipped: true },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const now = Date.now();
    await db
      .prepare(
        `INSERT INTO site_counters (key, value, updated_at)
         VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET value = value + 1, updated_at = excluded.updated_at`
      )
      .bind(VISITOR_KEY, now)
      .run();

    const row = await db
      .prepare('SELECT value FROM site_counters WHERE key = ?')
      .bind(VISITOR_KEY)
      .first();
    const count = Number((row && row.value) || 0);

    return Response.json(
      { ok: true, count, visible: count >= VISITOR_REVEAL_THRESHOLD, threshold: VISITOR_REVEAL_THRESHOLD },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { ok: false, count: 0, visible: false, threshold: VISITOR_REVEAL_THRESHOLD },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
