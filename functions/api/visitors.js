const VISITOR_REVEAL_THRESHOLD = 500;
const VISITOR_KEY = 'visitors_total';

export async function onRequestGet(context) {
  const { env } = context;
  const db = env && env.DB;
  if (!db) {
    return Response.json(
      { ok: false, count: 0, visible: false, threshold: VISITOR_REVEAL_THRESHOLD },
      { status: 200, headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  }

  try {
    const row = await db
      .prepare('SELECT value FROM site_counters WHERE key = ?')
      .bind(VISITOR_KEY)
      .first();
    const count = Number((row && row.value) || 0);
    return Response.json(
      { ok: true, count, visible: count >= VISITOR_REVEAL_THRESHOLD, threshold: VISITOR_REVEAL_THRESHOLD },
      { headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  } catch {
    return Response.json(
      { ok: false, count: 0, visible: false, threshold: VISITOR_REVEAL_THRESHOLD },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
