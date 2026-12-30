import { neon } from '@neondatabase/serverless'
import { parseBody, type Snapshot } from '../src/shared.js'

const sql = neon(process.env.DATABASE_URL!)
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

// A row counts unless its part was reset after it arrived.
const live = sql`NOT EXISTS (SELECT 1 FROM resets r WHERE r.part = a.skill AND r.reset_at > a.received_at)`

async function snapshot(): Promise<Snapshot> {
  const [recent, count, days, tests] = await sql.transaction([
    sql`SELECT letter, skill, array_agg(correct ORDER BY rn) AS recent FROM (
          SELECT letter, skill, correct, row_number() OVER (PARTITION BY letter, skill ORDER BY answered_at DESC, id) AS rn FROM answers a WHERE ${live}
        ) r WHERE rn <= 3 GROUP BY letter, skill`,
    sql`SELECT count(*)::int AS n FROM answers a WHERE ${live}`,
    sql`SELECT DISTINCT to_char(answered_at AT TIME ZONE 'Asia/Jerusalem', 'YYYY-MM-DD') AS day FROM answers a WHERE ${live} ORDER BY day`,
    sql`SELECT id, match_score AS match, hear_score AS hear, write_score AS write, total, finished_at AS at
        FROM mock_tests t
        WHERE NOT EXISTS (SELECT 1 FROM resets r WHERE r.part = 'test' AND r.reset_at > t.received_at) ORDER BY finished_at DESC LIMIT 20`,
  ], { readOnly: true })
  return {
    recent: Object.fromEntries(recent.map(r => [`${r.letter}-${r.skill}`, r.recent])),
    answers: count[0].n,
    days: days.map(d => d.day),
    tests: tests as Snapshot['tests'],
  }
}

export async function GET() {
  return json(await snapshot())
}

export async function POST(req: Request) {
  const body = parseBody(await req.json().catch(() => null))
  if (!body) return json({ error: 'invalid body' }, 400)
  const { answers: a, tests: t, resets: r } = body
  // The client makes the ids, so sending the same answers twice is harmless.
  // Resets share the transaction's now() with the answers beside them, so those answers still count.
  await sql.transaction([
    sql`INSERT INTO resets (id, part) SELECT * FROM unnest(${r.map(x => x.id)}::uuid[], ${r.map(x => x.part)}::text[]) ON CONFLICT (id) DO NOTHING`,
    sql`INSERT INTO answers (id, letter, skill, correct, answered_at)
        SELECT * FROM unnest(${a.map(x => x.id)}::uuid[], ${a.map(x => x.letter)}::text[], ${a.map(x => x.skill)}::text[],
          ${a.map(x => x.correct)}::boolean[], ${a.map(x => x.at)}::timestamptz[])
        ON CONFLICT (id) DO NOTHING`,
    sql`INSERT INTO mock_tests (id, match_score, hear_score, write_score, total, finished_at)
        SELECT * FROM unnest(${t.map(x => x.id)}::uuid[], ${t.map(x => x.match)}::smallint[], ${t.map(x => x.hear)}::smallint[],
          ${t.map(x => x.write)}::smallint[], ${t.map(x => x.total)}::smallint[], ${t.map(x => x.at)}::timestamptz[])
        ON CONFLICT (id) DO NOTHING`,
  ])
  return json(await snapshot())
}
