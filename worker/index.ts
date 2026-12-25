// Serves the static site and emails contact briefs (POST /api/contact).
type Mail = { to: string; from: { email: string; name: string }; replyTo: { email: string; name: string }; subject: string; text: string };
type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  EMAIL: { send(mail: Mail): Promise<{ messageId: string }> };
  LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
  MAIL_TO: string;
  MAIL_FROM: string;
};

const FIELDS = [["name", "Name", 120], ["email", "Email", 200], ["phone", "Phone", 60], ["location", "Based in", 120], ["budget", "Project", 120], ["message", "Message", 5000]] as const;
const MAX_BODY = 32_000;

const reply = (status: number, body: { ok: boolean; error?: string }) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function contact(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") return reply(405, { ok: false, error: "method" });
  if (request.headers.get("Origin") !== new URL(request.url).origin) return reply(403, { ok: false, error: "origin" });
  const { success } = await env.LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
  if (!success) return reply(429, { ok: false, error: "rate" });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { ok: false, error: "size" });
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return reply(400, { ok: false, error: "json" });
    data = parsed as Record<string, unknown>;
  } catch {
    return reply(400, { ok: false, error: "json" });
  }
  if (data.website) return reply(200, { ok: true }); // hidden field: only bots fill it

  const brief: Record<string, string> = {};
  for (const [key, , max] of FIELDS) {
    const value = data[key];
    const text = typeof value === "string" ? value.trim().slice(0, max) : "";
    brief[key] = key === "message" ? text : text.replace(/[\u0000-\u001f\u007f]+/g, " ");
  }
  if (!brief.name || !brief.message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(brief.email)) return reply(422, { ok: false, error: "fields" });

  const lines = FIELDS.filter(([key]) => key !== "message" && brief[key]).map(([key, label]) => `${label}: ${brief[key]}`);
  try {
    await env.EMAIL.send({
      to: env.MAIL_TO,
      from: { email: env.MAIL_FROM, name: "Portfolio contact form" },
      replyTo: { email: brief.email, name: brief.name },
      subject: `New message from ${brief.name}`,
      text: `${lines.join("\n")}\n\n${brief.message}\n\nReply to this email to answer ${brief.name}.`,
    });
  } catch (error) {
    console.error("contact email failed", error instanceof Error ? error.message : "unknown");
    return reply(502, { ok: false, error: "send" });
  }
  return reply(200, { ok: true });
}

const worker = {
  fetch(request: Request, env: Env): Promise<Response> {
    return new URL(request.url).pathname === "/api/contact" ? contact(request, env) : env.ASSETS.fetch(request);
  },
};
export default worker;
