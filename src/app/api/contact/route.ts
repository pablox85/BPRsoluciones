import { SeverityNumber } from "@opentelemetry/api-logs";
import { after, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { formatSeoLeadEmail, parseSeoLeadDiagnosis } from "@/lib/seo/diagnostic-score";
import {
  ContactInputError, isSingleContactEmail, readContactPayload, validateContactRequest,
} from "@/lib/contact/guard";
import {
  emitContactLog,
  posthogLogProvider,
} from "../../../../instrumentation";

export const runtime = "nodejs";



type MailError = Error & {
  code?: string;
  command?: string;
  responseCode?: number;
};

function readText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function apiError(
  error: string,
  code: string,
  status: number,
  requestId: string,
) {
  return NextResponse.json({ error, code, requestId }, { status });
}

function logContactOutcome(
  body: string,
  severityNumber: SeverityNumber,
  attributes: Record<string, boolean | string>,
) {
  emitContactLog(body, severityNumber, attributes);
  after(async () => {
    await posthogLogProvider?.forceFlush();
  });
}

function classifyMailError(error: MailError) {
  if (error.code === "EAUTH" || error.responseCode === 535) {
    return {
      code: "SMTP_AUTH_FAILED",
      status: 502,
    };
  }

  if (
    ["ECONNECTION", "ESOCKET", "ETIMEDOUT", "ECONNREFUSED"].includes(
      error.code ?? "",
    )
  ) {
    return {
      code: "SMTP_CONNECTION_FAILED",
      status: 504,
    };
  }

  if (error.code === "EDNS") {
    return {
      code: "SMTP_DNS_FAILED",
      status: 502,
    };
  }

  if (error.code === "EENVELOPE") {
    return {
      code: "SMTP_RECIPIENT_REJECTED",
      status: 502,
    };
  }

  return {
    code: "EMAIL_SEND_FAILED",
    status: 500,
  };
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID().slice(0, 8);

  try {
    validateContactRequest(request);
    const body = await readContactPayload(request);
    const isSeoLead = body.source === "seo_diagnostic";
    // Opens this specialized input in preview only. The regular contact path is unchanged.
    if (isSeoLead && process.env.VERCEL_ENV === "production") {
      return apiError("No disponible.", "FORM_UNAVAILABLE", 404, requestId);
    }
    const seoHost = typeof body.reviewedHost === "string" ? body.reviewedHost.trim().toLowerCase() : "";
    const validSeoHost = seoHost.length <= 253 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(seoHost);
    const seoDiagnosis = isSeoLead && validSeoHost ? parseSeoLeadDiagnosis(body.diagnosis, seoHost) : null;
    const name = readText(body.name, 120).replace(/\s+/g, " ");
    const company = readText(body.company, 160);
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = readText(body.phone, 50);
    const service = readText(body.service, 120);
    const message = readText(body.message, 4_000);
    const website = readText(body.website, 200);

    if (website) {
      return apiError(
        "No se pudo procesar la consulta.",
        "FORM_SPAM_DETECTED",
        400,
        requestId,
      );
    }

    if (!isSingleContactEmail(email) || (isSeoLead ? !seoDiagnosis : !name || !message)) {
      return apiError(
        isSeoLead ? "Ingresá un correo y un diagnóstico válidos." : "Completá tu nombre, un email válido y el mensaje.",
        "FORM_VALIDATION_FAILED",
        400,
        requestId,
      );
    }

    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT ?? 465);
    const user = process.env.SMTP_USER?.trim();
    // Google muestra las contraseñas de aplicación en grupos de cuatro.
    // Quitamos esos espacios para evitar un fallo de autenticación en Vercel.
    const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");
    const to = (isSeoLead ? process.env.SEO_DIAGNOSTIC_TO_EMAIL : process.env.CONTACT_TO_EMAIL)?.trim();

    if (!host || !user || !pass || !to || !Number.isInteger(port) || port < 1 || port > 65535) {
      logContactOutcome(
        "Contact email configuration is incomplete",
        SeverityNumber.ERROR,
        {
          "contact.outcome": "configuration_missing",
        },
      );
      console.error("[contact] Configuración SMTP incompleta.", {
        requestId,
        hasHost: Boolean(host),
        hasPort: Number.isFinite(port),
        hasUser: Boolean(user),
        hasPass: Boolean(pass),
        hasRecipient: Boolean(to),
      });
      return apiError(
        "El envío no está configurado completamente. Probá por WhatsApp o email.",
        "EMAIL_CONFIG_MISSING",
        503,
        requestId,
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      disableFileAccess: true,
      disableUrlAccess: true,
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    await transporter.sendMail({
      from: `BPR Soluciones <${user}>`,
      to,
      replyTo: { name: "", address: email },
      subject: isSeoLead ? "Nueva consulta del diagnóstico SEO de BPR" : `Nueva consulta web — ${name}`,
      text: isSeoLead && seoDiagnosis ? formatSeoLeadEmail(email, seoDiagnosis) : [
        "Nueva consulta desde bprsoluciones.",
        "",
        `Nombre: ${name}`,
        `Empresa: ${company || "No indicada"}`,
        `Email: ${email}`,
        `Teléfono: ${phone || "No indicado"}`,
        `Servicio: ${service || "No indicado"}`,
        "",
        "Mensaje:",
        message,
      ].join("\n"),
    });

    logContactOutcome("Contact email sent", SeverityNumber.INFO, {
      "contact.outcome": "sent",
      ...(isSeoLead ? { "contact.source": "seo_diagnostic" } : {}),
      "contact.has_selected_service": Boolean(service),
    });

    return NextResponse.json({ ok: true, requestId });
  } catch (error) {
    if (error instanceof ContactInputError) {
      return apiError(
        error.status === 413
          ? "La consulta supera el tamaño permitido."
          : "La solicitud enviada no es válida.",
        "FORM_INVALID_REQUEST",
        error.status,
        requestId,
      );
    }

    const mailError = error as MailError;
    const diagnostic = classifyMailError(mailError);

    logContactOutcome("Contact email delivery failed", SeverityNumber.ERROR, {
      "contact.outcome": "delivery_failed",
      "contact.error_code": diagnostic.code,
    });
    console.error("[contact] Falló el envío SMTP.", {
      requestId,
      code: mailError.code ?? "UNKNOWN",
      command: mailError.command ?? "UNKNOWN",
      responseCode: mailError.responseCode ?? null,
      message: mailError.message,
    });

    return apiError(
      "No pudimos enviar tu consulta. Probá nuevamente o escribinos por WhatsApp.",
      "EMAIL_SEND_FAILED",
      diagnostic.status,
      requestId,
    );
  }
}
