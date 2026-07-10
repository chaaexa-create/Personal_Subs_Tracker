/**
 * Email sending via Resend REST API.
 * No extra npm package needed — uses native fetch.
 * Docs: https://resend.com/docs/api-reference/emails/send-email
 *
 * Required env: RESEND_API_KEY, NEXT_PUBLIC_APP_URL
 */

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[email] RESEND_API_KEY is not set — skipping email send.");
    return false;
  }

  const from =
    process.env.EMAIL_FROM ?? "SubTrack <noreply@subtrack.app>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    console.error(`[email] Resend error ${response.status}: ${body}`);
    return false;
  }

  return true;
}

// ─── HTML Templates ──────────────────────────────────────────────────────────

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export interface BillReminderData {
  userName: string | null;
  serviceName: string;
  price: number;
  billingCycle: "monthly" | "yearly";
  nextBillDate: string; // YYYY-MM-DD
  daysUntilDue: number;
  appUrl: string;
}

export function buildBillReminderEmail(data: BillReminderData): string {
  const {
    userName,
    serviceName,
    price,
    billingCycle,
    nextBillDate,
    daysUntilDue,
    appUrl,
  } = data;

  const greeting = userName ? `Hei, ${userName.split(" ")[0]}!` : "Hei!";
  const cycleLabel = billingCycle === "monthly" ? "per bulan" : "per tahun";
  const dateLabel = new Date(nextBillDate + "T00:00:00").toLocaleDateString(
    "id-ID",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" }
  );

  return /* html */ `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pengingat Tagihan — ${serviceName}</title>
</head>
<body style="margin:0;padding:0;background:#09090b;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#09090b;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:520px;background:#18181b;border-radius:16px;border:1px solid #27272a;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="padding:28px 32px 20px;border-bottom:1px solid #27272a;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="display:inline-block;background:#6d28d9;border-radius:10px;width:36px;height:36px;text-align:center;line-height:36px;">
                      <span style="color:#fff;font-size:14px;font-weight:700;">ST</span>
                    </div>
                    <span style="color:#a1a1aa;font-size:13px;font-weight:600;vertical-align:middle;margin-left:10px;">SubTrack</span>
                  </td>
                  <td align="right">
                    <span style="background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;">
                      ⏰ ${daysUntilDue} HARI LAGI
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 16px;color:#e4e4e7;font-size:16px;font-weight:600;">${greeting}</p>
              <p style="margin:0 0 24px;color:#a1a1aa;font-size:14px;line-height:1.6;">
                Langganan <strong style="color:#e4e4e7;">${serviceName}</strong> kamu akan ditagih
                <strong style="color:#fbbf24;">${daysUntilDue} hari lagi</strong>, tepatnya pada
                <strong style="color:#e4e4e7;">${dateLabel}</strong>.
              </p>

              <!-- Bill card -->
              <table width="100%" cellpadding="0" cellspacing="0"
                style="background:#09090b;border:1px solid #3f3f46;border-radius:12px;margin-bottom:24px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 4px;color:#71717a;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Layanan</p>
                    <p style="margin:0 0 16px;color:#e4e4e7;font-size:18px;font-weight:700;">${serviceName}</p>
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td>
                          <p style="margin:0;color:#71717a;font-size:11px;">Tagihan</p>
                          <p style="margin:4px 0 0;color:#a78bfa;font-size:20px;font-weight:800;">${formatIDR(price)}</p>
                          <p style="margin:0;color:#71717a;font-size:11px;">${cycleLabel}</p>
                        </td>
                        <td align="right">
                          <p style="margin:0;color:#71717a;font-size:11px;">Tanggal Tagihan</p>
                          <p style="margin:4px 0 0;color:#e4e4e7;font-size:14px;font-weight:600;">${dateLabel}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${appUrl}/dashboard"
                      style="display:inline-block;background:#6d28d9;color:#fff;font-size:14px;font-weight:600;
                             padding:12px 28px;border-radius:10px;text-decoration:none;letter-spacing:0.01em;">
                      Lihat Dashboard →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #27272a;text-align:center;">
              <p style="margin:0;color:#52525b;font-size:11px;line-height:1.6;">
                Email ini dikirim otomatis oleh SubTrack karena kamu memiliki langganan aktif.<br/>
                <a href="${appUrl}/subscriptions" style="color:#71717a;text-decoration:underline;">Kelola langganan</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
