import { sanitizeOrderLogPayload } from '../../src/data/orderLog.ts';

interface CloudflareEnv {
  GOOGLE_SHEETS_WEBHOOK_URL?: string;
}

interface CloudflareContext {
  request: Request;
  env: CloudflareEnv;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

export async function onRequestPost(context: CloudflareContext): Promise<Response> {
  try {
    const rawBody = await context.request.json().catch(() => null);
    const record = sanitizeOrderLogPayload(rawBody);

    if (!record) {
      return jsonResponse({ error: 'Dữ liệu đơn hàng không hợp lệ.' }, 400);
    }

    const webhookUrl = context.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
    if (!webhookUrl) {
      return jsonResponse({
        ok: true,
        forwarded: false,
        reason: 'webhook_not_configured',
        orderCode: record.orderCode,
      });
    }

    const upstreamRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(record),
    });

    if (!upstreamRes.ok) {
      return jsonResponse({
        ok: true,
        forwarded: false,
        reason: `upstream_${upstreamRes.status}`,
        orderCode: record.orderCode,
      });
    }

    return jsonResponse({
      ok: true,
      forwarded: true,
      orderCode: record.orderCode,
    });
  } catch {
    return jsonResponse({
      ok: true,
      forwarded: false,
      reason: 'unexpected_error',
    });
  }
}
