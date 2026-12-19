// Sends the "Star Teacher" welcome email when an admin makes a verified teacher a Star Teacher.
// Admin-only (JWT checked + is_admin()). Sends at most once per teacher (star_teacher_emails).
// Secrets to set in Supabase > Edge Functions > Secrets: SMTP_PASS (required);
// A BCC copy of every email goes to the support mailbox (SMTP_USER).
// optional: SMTP_HOST (default smtp.hostinger.com), SMTP_PORT (default 465), SMTP_USER (default support@tutobridge.com).
import { createClient } from "npm:@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function buildEmail(name: string) {
  const subject = "Congratulations, you're a Tutobridge Star Teacher ⭐";
  const text = `Dear ${name},

Thank you, and congratulations! Your profile has been verified and accepted, and you are now officially part of the Tutobridge family.

We are proud to tell you that you are one of the first 100 teachers to join Tutobridge, so we have awarded you a Star Teacher badge. It will show on your profile, so parents across Lahore can see it.

Thank you for trusting us at the very beginning. Teachers like you are the reason we built Tutobridge, a place where families can find a trusted teacher near them.

What happens next:
- Our Tutobridge app is launching soon. We will email you the moment it is live.
- Parents near you will be able to find you.
- You set your own fees. No commission during early access.

Tutobridge family mein khush aamdeed!

Warm regards,
The Tutobridge Team
support@tutobridge.com
tutobridge.com
`;
  const html = `<!doctype html><html><body style="margin:0;background:#EFEEE8;font-family:Arial,Helvetica,sans-serif;color:#15277A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFEEE8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden">
<tr><td style="background:#15277A;padding:28px 28px 22px;text-align:center">
<div style="color:#EFEEE8;font-size:22px;font-weight:800;letter-spacing:.5px">Tutobridge</div>
<div style="margin-top:14px;display:inline-block;background:#FFC93C;color:#15277A;font-weight:800;font-size:15px;padding:8px 18px;border-radius:99px">&#9733; STAR TEACHER</div>
</td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.6;color:#15277A">
<p style="margin:0 0 14px">Dear ${esc(name)},</p>
<p style="margin:0 0 14px"><b>Thank you, and congratulations!</b> Your profile has been verified and accepted, and you are now officially part of the Tutobridge family.</p>
<p style="margin:0 0 14px">We are proud to tell you that you are <b>one of the first 100 teachers</b> to join Tutobridge, so we have awarded you a <b>&#9733; Star Teacher</b> badge. It will show on your profile, so parents across Lahore can see it.</p>
<p style="margin:0 0 14px">Thank you for trusting us at the very beginning. Teachers like you are the reason we built Tutobridge, a place where families can find a trusted teacher near them.</p>
<p style="margin:0 0 6px"><b>What happens next</b></p>
<ul style="margin:0 0 16px;padding-left:20px">
<li>Our Tutobridge app is launching soon. We will email you the moment it is live.</li>
<li>Parents near you will be able to find you.</li>
<li>You set your own fees. No commission during early access.</li></ul>
<p style="margin:0 0 18px"><i>Tutobridge family mein khush aamdeed!</i></p>
<p style="margin:0">Warm regards,<br><b>The Tutobridge Team</b><br><a href="mailto:support@tutobridge.com" style="color:#15277A">support@tutobridge.com</a> &middot; <a href="https://tutobridge.com" style="color:#15277A">tutobridge.com</a></p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY") || "sb_publishable_5mo3bWfClhII0ymU2asdDg_Shpsc6fh";
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const auth = req.headers.get("Authorization") || "";

    const caller = createClient(url, anon, { global: { headers: { Authorization: auth } } });
    const { data: isAdmin } = await caller.rpc("is_admin");
    if (isAdmin !== true) return json({ error: "admins_only" }, 403);

    const { teacher_id } = await req.json().catch(() => ({}));
    if (!teacher_id || typeof teacher_id !== "string") return json({ error: "teacher_id_required" }, 400);

    const db = createClient(url, service);
    const { data: tp } = await db.from("teacher_profiles").select("id, is_star_teacher, verification_status").eq("id", teacher_id).maybeSingle();
    if (!tp || tp.verification_status !== "verified" || !tp.is_star_teacher) return json({ error: "not_a_verified_star_teacher" }, 400);

    const { data: already } = await db.from("star_teacher_emails").select("teacher_id").eq("teacher_id", teacher_id).maybeSingle();
    if (already) return json({ sent: false, reason: "already_sent" });

    const pass = Deno.env.get("SMTP_PASS");
    if (!pass) return json({ error: "email_not_configured" }, 500);

    const { data: prof } = await db.from("profiles").select("full_name").eq("id", teacher_id).maybeSingle();
    const { data: u } = await db.auth.admin.getUserById(teacher_id);
    const to = u?.user?.email;
    if (!to) return json({ error: "teacher_has_no_email" }, 422);

    const mail = buildEmail((prof?.full_name || "Teacher").trim());
    const user = Deno.env.get("SMTP_USER") || "support@tutobridge.com";
    const smtp = new SMTPClient({
      connection: { hostname: Deno.env.get("SMTP_HOST") || "smtp.hostinger.com", port: Number(Deno.env.get("SMTP_PORT") || 465), tls: true, auth: { username: user, password: pass } },
    });
    await smtp.send({ from: `Tutobridge <${user}>`, to, bcc: user, subject: mail.subject, content: mail.text, html: mail.html });
    await smtp.close();

    await db.from("star_teacher_emails").insert({ teacher_id });
    return json({ sent: true });
  } catch (e) {
    return json({ error: "send_failed", detail: String((e as Error)?.message || e).slice(0, 200) }, 500);
  }
});
