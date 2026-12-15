import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  buildTranGiaoSystemInstruction,
  type AdvisorPageContext,
} from './src/data/consultantPrompt.ts';
import { sanitizeOrderLogPayload } from './src/data/orderLog.ts';

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callGeminiWithFallback(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  systemInstruction: string
) {
  const attempts: Array<{
    model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
    delayMs: number;
  }> = [
    { model: 'gemini-4-hydrogen', delayMs: 0 },
    { model: 'gemini-4-hydrogen', delayMs: 500 },
    { model: 'gemini-3.5-flash-lite', delayMs: 400 },
    { model: 'gemini-3.5-flash-lite', delayMs: 800 },
  ];

  let lastError: unknown;
  for (const step of attempts) {
    if (step.delayMs > 0) {
      await new Promise((r) => setTimeout(r, step.delayMs));
    }
    try {
      return await ai.models.generateContent({
        model: step.model,
        contents,
        config:
          step.model === 'gemini-4-hydrogen'
            ? {
                systemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : { systemInstruction },
      });
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const nonRetryable =
        status === 400 || status === 401 || status === 403 || status === 404;
      if (nonRetryable) {
        throw err;
      }
    }
  }
  throw lastError;
}

async function callGeminiStreamWithFallback(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  systemInstruction: string
) {
  const attempts: Array<{
    model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
    delayMs: number;
  }> = [
    { model: 'gemini-4-hydrogen', delayMs: 0 },
    { model: 'gemini-4-hydrogen', delayMs: 500 },
    { model: 'gemini-3.5-flash-lite', delayMs: 400 },
    { model: 'gemini-3.5-flash-lite', delayMs: 800 },
  ];

  let lastError: unknown;
  for (const step of attempts) {
    if (step.delayMs > 0) {
      await new Promise((r) => setTimeout(r, step.delayMs));
    }
    try {
      const stream = await ai.models.generateContentStream({
        model: step.model,
        contents,
        config:
          step.model === 'gemini-4-hydrogen'
            ? {
                systemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : { systemInstruction },
      });

      const iterator = stream[Symbol.asyncIterator]();
      const firstResult = await iterator.next();
      return { firstResult, iterator };
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const nonRetryable =
        status === 400 || status === 401 || status === 403 || status === 404;
      if (nonRetryable) {
        throw err;
      }
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/chat', async (req, res) => {
    try {
      const ai = createGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
        });
        return;
      }

      const body = (req.body ?? {}) as {
        messages?: unknown;
        context?: AdvisorPageContext;
        stream?: boolean;
      };

      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        res.status(400).json({ error: 'Nội dung tin nhắn không hợp lệ.' });
        return;
      }

      const cleanedMessages: ChatMessageInput[] = body.messages
        .slice(-16)
        .filter(
          (m): m is ChatMessageInput =>
            Boolean(m) &&
            typeof m === 'object' &&
            ((m as ChatMessageInput).role === 'user' ||
              (m as ChatMessageInput).role === 'assistant') &&
            typeof (m as ChatMessageInput).content === 'string' &&
            (m as ChatMessageInput).content.trim().length > 0
        )
        .map((m) => ({
          role: m.role,
          content: m.content.trim().slice(0, 2000),
        }));

      if (
        cleanedMessages.length === 0 ||
        cleanedMessages[cleanedMessages.length - 1].role !== 'user'
      ) {
        res.status(400).json({ error: 'Vui lòng nhập câu hỏi cần tư vấn.' });
        return;
      }

      const contents: Array<{
        role: 'user' | 'model';
        parts: Array<{ text: string }>;
      }> = cleanedMessages.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      const systemInstruction = buildTranGiaoSystemInstruction(body.context);

      if (body.stream) {
        const { firstResult, iterator } = await callGeminiStreamWithFallback(
          ai,
          contents,
          systemInstruction
        );

        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        let emittedAny = false;
        const writeDelta = (text?: string) => {
          if (!text) return;
          emittedAny = true;
          res.write(`data: ${JSON.stringify({ delta: text })}\n\n`);
        };

        try {
          if (!firstResult.done) {
            writeDelta(firstResult.value.text);
          }
          while (true) {
            const next = await iterator.next();
            if (next.done) break;
            writeDelta(next.value.text);
          }
          if (!emittedAny) {
            res.write(
              `data: ${JSON.stringify({
                error: 'Trợ lý chưa nhận được phản hồi phù hợp. Bạn thử hỏi lại nhé.',
              })}\n\n`
            );
          } else {
            res.write('data: {"done":true}\n\n');
          }
        } catch (streamErr) {
          console.error('Gemini stream interruption:', streamErr);
          res.write(
            `data: ${JSON.stringify({
              error: 'Kết nối phản hồi bị gián đoạn giữa chừng. Bạn thử lại nhé.',
            })}\n\n`
          );
        } finally {
          res.end();
        }
        return;
      }

      const response = await callGeminiWithFallback(
        ai,
        contents,
        systemInstruction
      );

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'Trợ lý chưa nhận được phản hồi phù hợp. Bạn thử hỏi lại nhé.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 403) {
        res.status(status).json({
          error:
            'API Key chưa hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra lại trong Settings > Secrets.',
        });
        return;
      }
      if (status === 429 || status === 503) {
        res.status(status).json({
          error:
            'Hệ thống AI đang quá tải tạm thời. Bạn bấm "Thử gửi lại" sau vài giây hoặc nhắn Zalo 0909.401.496 nhé.',
        });
        return;
      }
      console.error('Gemini chat error:', err);
      res.status(500).json({
        error:
          'Không thể kết nối trợ lý tư vấn lúc này. Bạn có thể liên hệ Zalo 0909.401.496 để được hỗ trợ ngay.',
      });
    }
  });

  app.post('/api/order-log', async (req, res) => {
    try {
      const record = sanitizeOrderLogPayload(req.body);
      if (!record) {
        res.status(400).json({ error: 'Dữ liệu đơn hàng không hợp lệ.' });
        return;
      }

      console.log(
        `[Order Log] ${record.orderCode} | ${record.packageName} (${record.boxQuantity} set) | ${record.grandTotal}đ`
      );

      const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
      if (!webhookUrl) {
        res.json({
          ok: true,
          forwarded: false,
          reason: 'webhook_not_configured',
          orderCode: record.orderCode,
        });
        return;
      }

      const upstreamRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });

      if (!upstreamRes.ok) {
        console.warn(
          `[Order Log] Google Sheets webhook returned status ${upstreamRes.status}`
        );
        res.json({
          ok: true,
          forwarded: false,
          reason: `upstream_${upstreamRes.status}`,
          orderCode: record.orderCode,
        });
        return;
      }

      res.json({
        ok: true,
        forwarded: true,
        orderCode: record.orderCode,
      });
    } catch (err) {
      console.warn('[Order Log] Error forwarding order log:', err);
      res.json({
        ok: true,
        forwarded: false,
        reason: 'unexpected_error',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
