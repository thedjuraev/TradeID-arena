import nodemailer from "nodemailer";

// ─── Transporter ──────────────────────────────────────────

function getTransporter() {
  // Для development — просто логируем
  if (!process.env.EMAIL_SERVER_HOST) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST,
    port: parseInt(process.env.EMAIL_SERVER_PORT || "587"),
    secure: false,
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
  });
}

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailOptions): Promise<boolean> {
  const transporter = getTransporter();

  if (!transporter) {
    console.log(`[Email] (dev mode) To: ${to}, Subject: ${subject}`);
    return true;
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || "TradeID Arena <noreply@tradeid.ru>",
      to,
      subject,
      html,
    });
    return true;
  } catch (err) {
    console.error("[Email] Send failed:", err);
    return false;
  }
}

// ─── Templates ────────────────────────────────────────────

export const emailTemplates = {
  applicationReceived(name: string) {
    return {
      subject: "TradeID Arena — Заявка принята",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">TradeID Arena</h2>
          <p>Привет, <strong>${name}</strong>!</p>
          <p>Мы получили твою заявку на участие в TradeID Arena.</p>
          <p>Наша команда рассмотрит её в течение 24-48 часов. Мы сообщим результат на этот email.</p>
          <br>
          <p style="color: #666;">— Команда TradeID Arena</p>
        </div>
      `,
    };
  },

  applicationApproved(name: string) {
    return {
      subject: "TradeID Arena — Заявка одобрена!",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">TradeID Arena</h2>
          <p>Привет, <strong>${name}</strong>!</p>
          <p>Отличные новости! Твоя заявка <strong>одобрена</strong>.</p>
          <p>Теперь ты можешь войти на платформу и настроить свой профиль трейдера.</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/login" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 16px;">
            Войти в TradeID Arena
          </a>
          <br><br>
          <p style="color: #666;">— Команда TradeID Arena</p>
        </div>
      `,
    };
  },

  applicationRejected(name: string, reason?: string | null) {
    return {
      subject: "TradeID Arena — Статус заявки",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">TradeID Arena</h2>
          <p>Привет, <strong>${name}</strong>.</p>
          <p>К сожалению, на данный момент мы не можем одобрить твою заявку.</p>
          ${reason ? `<p><strong>Причина:</strong> ${reason}</p>` : ""}
          <p>Ты можешь подать заявку повторно, предоставив дополнительную информацию о своих торговых результатах.</p>
          <br>
          <p style="color: #666;">— Команда TradeID Arena</p>
        </div>
      `,
    };
  },
};
