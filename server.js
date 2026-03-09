// ============================================================
// Simulador de Baldosas — Server with Gemini API proxy
// ============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');

// --- Load .env ---
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const idx = trimmed.indexOf('=');
    if (idx > 0) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      process.env[key] = val;
    }
  });
}

const PORT = 3001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

// --- Helpers ---
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString()));
    req.on('error', reject);
  });
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function jsonResponse(res, status, data) {
  cors(res);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// --- Gemini API call via native https ---
function callGeminiAPI(model, requestBody) {
  return new Promise((resolve, reject) => {
    const https = require('https');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
    const parsed = new URL(url);
    const postData = JSON.stringify(requestBody);

    const options = {
      hostname: parsed.hostname,
      port: 443,
      path: parsed.pathname + parsed.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    const req = https.request(options, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString();
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(120000, () => {
      req.destroy(new Error('Request timeout'));
    });
    req.write(postData);
    req.end();
  });
}

// ============================================================
// HTTP Server
// ============================================================
const server = http.createServer(async (req, res) => {

  // CORS preflight
  if (req.method === 'OPTIONS') {
    cors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  // --- API endpoint: POST /api/generate ---
  if (req.method === 'POST' && req.url === '/api/generate') {
    try {
      if (!GEMINI_API_KEY || GEMINI_API_KEY === 'PEGA_TU_API_KEY_AQUI') {
        jsonResponse(res, 500, {
          error: 'API key no configurada. Edita el archivo .env con tu clave de Google AI Studio.'
        });
        return;
      }

      const body = JSON.parse(await readBody(req));
      const { prompt, imageBase64, mimeType, model } = body;

      if (!prompt || !imageBase64) {
        jsonResponse(res, 400, { error: 'Faltan prompt o imageBase64' });
        return;
      }

      const geminiModel = model || 'gemini-2.5-flash-image';

      // Build Gemini request
      const geminiBody = {
        contents: [{
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType || 'image/jpeg',
                data: imageBase64,
              }
            }
          ]
        }],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
        },
      };

      console.log(`[Generate] Model: ${geminiModel} | Prompt: ${prompt.substring(0, 80)}...`);

      const result = await callGeminiAPI(geminiModel, geminiBody);

      if (result.status !== 200) {
        console.error('[Gemini Error]', JSON.stringify(result.data).substring(0, 500));
        jsonResponse(res, result.status, {
          error: result.data?.error?.message || 'Error de la API de Gemini',
          details: result.data
        });
        return;
      }

      // Extract image from response
      const candidates = result.data?.candidates;
      if (!candidates || candidates.length === 0) {
        jsonResponse(res, 500, { error: 'No se obtuvo respuesta de Gemini' });
        return;
      }

      const parts = candidates[0]?.content?.parts || [];
      let imageData = null;
      let textResponse = '';

      for (const part of parts) {
        if (part.inlineData) {
          imageData = {
            base64: part.inlineData.data,
            mimeType: part.inlineData.mimeType || 'image/png',
          };
        }
        if (part.text) {
          textResponse += part.text;
        }
      }

      if (!imageData) {
        jsonResponse(res, 500, {
          error: 'Gemini no devolvió una imagen. Intenta con otra foto o prompt.',
          text: textResponse
        });
        return;
      }

      console.log('[Generate] Success — image returned');
      jsonResponse(res, 200, {
        image: `data:${imageData.mimeType};base64,${imageData.base64}`,
        text: textResponse
      });

    } catch (err) {
      console.error('[Server Error]', err.message);
      jsonResponse(res, 500, { error: err.message });
    }
    return;
  }

  // --- API endpoint: POST /api/lead ---
  if (req.method === 'POST' && req.url === '/api/lead') {
    try {
      const body = JSON.parse(await readBody(req));
      const { name, email, phone, tile, timestamp } = body;

      const leadsFile = path.join(__dirname, 'leads.json');
      let leads = [];
      if (fs.existsSync(leadsFile)) {
        try { leads = JSON.parse(fs.readFileSync(leadsFile, 'utf8')); } catch { leads = []; }
      }

      leads.push({ name, email, phone, tile, timestamp });
      fs.writeFileSync(leadsFile, JSON.stringify(leads, null, 2), 'utf8');

      console.log(`[Lead] ${name} | ${email} | ${phone} | ${tile}`);
      jsonResponse(res, 200, { success: true });
    } catch (err) {
      console.error('[Lead Error]', err.message);
      jsonResponse(res, 500, { error: err.message });
    }
    return;
  }

  // --- API endpoint: GET /api/status ---
  if (req.method === 'GET' && req.url === '/api/status') {
    const configured = !!GEMINI_API_KEY && GEMINI_API_KEY !== 'PEGA_TU_API_KEY_AQUI';
    jsonResponse(res, 200, {
      apiConfigured: configured,
      message: configured
        ? 'API key configurada correctamente'
        : 'API key no configurada. Edita el archivo .env'
    });
    return;
  }

  // --- Static files ---
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    cors(res);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`\n  🏠 Simulador de Baldosas`);
  console.log(`  📡 http://localhost:${PORT}`);
  console.log(`  🔑 API Key: ${GEMINI_API_KEY && GEMINI_API_KEY !== 'PEGA_TU_API_KEY_AQUI' ? 'Configurada ✓' : '⚠ NO configurada — edita .env'}\n`);
});
