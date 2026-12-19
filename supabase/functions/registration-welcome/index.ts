// Sends the "thank you for registering" email to a new teacher or parent.
// Called by a database trigger (public.notify_registration_welcome) right after a profile is created.
// No login required to call it, so it protects itself: it only emails a profile that was created in the last
// 30 minutes, and only once per person (welcome_emails). Every email is BCC'd to support@tutobridge.com.
// Secret needed in Supabase > Edge Functions > Secrets: SMTP_PASS (same one the star-teacher email uses).
import { createClient } from "npm:@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function buildEmail(name: string, role: "teacher" | "parent") {
  const teacher = role === "teacher";
  const subject = teacher
    ? "Thank you for registering, you're part of the Tutobridge family"
    : "Thank you for registering, welcome to the Tutobridge family";
  const lines = teacher
    ? [
        "Thank you for registering as a teacher on Tutobridge. You are now part of the Tutobridge family.",
        "We are building Lahore's biggest directory of trusted teachers, and we are glad you are in it from the start.",
      ]
    : [
        "Thank you for registering on Tutobridge. You are now part of the Tutobridge family.",
        "Tutobridge helps families in Lahore find trusted teachers near them, and we are glad you are here.",
      ];
  const next = teacher
    ? [
        "Complete your profile and upload your documents. Teachers with documents earn stars on their page.",
        "Registering is free, and we take no commission during early access.",
        "Our Tutobridge app is launching soon. We will email you the moment it is live.",
      ]
    : [
        "Confirm your email using the link we sent you, then log in and search for teachers near you.",
        "Registering is free.",
        "Our Tutobridge app is launching soon. We will email you the moment it is live.",
      ];
  const spam = "If our emails ever land in your Spam or Junk folder, please mark them as \"Not spam\" so you do not miss anything.";
  const text = `Dear ${name},

${lines.join("\n\n")}

What happens next:
${next.map((n) => "- " + n).join("\n")}

${spam}

Tutobridge family mein khush aamdeed!

Warm regards,
The Tutobridge Team
support@tutobridge.com
tutobridge.com
`;
  const html = `<!doctype html><html><body style="margin:0;background:#EFEEE8;font-family:Arial,Helvetica,sans-serif;color:#15277A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFEEE8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden">
<tr><td style="background:#15277A;padding:28px;text-align:center"><div style="color:#EFEEE8;font-size:22px;font-weight:800;letter-spacing:.5px">Tutobridge</div></td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.6;color:#15277A">
<p style="margin:0 0 14px">Dear ${esc(name)},</p>
${lines.map((l) => `<p style="margin:0 0 14px">${esc(l)}</p>`).join("\n")}
<p style="margin:0 0 6px"><b>What happens next</b></p>
<ul style="margin:0 0 16px;padding-left:20px">${next.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
<p style="margin:0 0 16px;font-size:14px;color:#4a5680">${esc(spam)}</p>
<p style="margin:0 0 18px"><i>Tutobridge family mein khush aamdeed!</i></p>
<p style="margin:0">Warm regards,<br><b>The Tutobridge Team</b><br><a href="mailto:support@tutobridge.com" style="color:#15277A">support@tutobridge.com</a> &middot; <a href="https://tutobridge.com" style="color:#15277A">tutobridge.com</a></p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  let claimed = false;
  let db: ReturnType<typeof createClient> | null = null;
  let userId = "";
  try {
    const { user_id } = await req.json().catch(() => ({}));
    if (typeof user_id !== "string" || !UUID.test(user_id)) return json({ error: "user_id_required" }, 400);
    userId = user_id;

    const pass = Deno.env.get("SMTP_PASS");
    if (!pass) return json({ error: "email_not_configured" }, 500);

    db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: prof } = await db.from("profiles").select("full_name, role, created_at").eq("id", userId).maybeSingle();
    if (!prof) return json({ sent: false, reason: "no_profile" }, 404);
    if (prof.role !== "teacher" && prof.role !== "parent") return json({ sent: false, reason: "role_skipped" });
    if (Date.now() - new Date(prof.created_at).getTime() > 30 * 60 * 1000) return json({ sent: false, reason: "too_old" });

    // Claim first, so two calls at once cannot send two emails.
    const { error: claimErr } = await db.from("welcome_emails").insert({ user_id: userId });
    if (claimErr) return json({ sent: false, reason: "already_sent" });
    claimed = true;

    const { data: u } = await db.auth.admin.getUserById(userId);
    const to = u?.user?.email;
    if (!to) { await db.from("welcome_emails").delete().eq("user_id", userId); return json({ sent: false, reason: "no_email" }, 422); }

    const first = (prof.full_name || "").trim() || (prof.role === "teacher" ? "Teacher" : "Parent");
    const mail = buildEmail(first, prof.role);
    const user = Deno.env.get("SMTP_USER") || "support@tutobridge.com";
    const smtp = new SMTPClient({
      connection: { hostname: Deno.env.get("SMTP_HOST") || "smtp.hostinger.com", port: Number(Deno.env.get("SMTP_PORT") || 465), tls: true, auth: { username: user, password: pass } },
    });
    await smtp.send({ from: `Tutobridge <${user}>`, to, bcc: user, subject: mail.subject, content: mail.text, html: mail.html });
    await smtp.close();
    return json({ sent: true });
  } catch (e) {
    if (claimed && db) await db.from("welcome_emails").delete().eq("user_id", userId); // let a retry happen
    return json({ error: "send_failed", detail: String((e as Error)?.message || e).slice(0, 200) }, 500);
  }
});
