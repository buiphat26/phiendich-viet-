import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const VOICE_MAP = {
  'vi-VN': 'vi-VN-HoaiMyNeural',
  'zh-CN': 'zh-CN-XiaoxiaoNeural',
  'zh-TW': 'zh-TW-HsiaoChenNeural'
};

function sanitizeText(s) {
  return String(s || '').trim().slice(0, 500);
}

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const url = new URL(req.url);
  const text = sanitizeText(url.searchParams.get('text'));
  const lang = url.searchParams.get('lang') || 'vi-VN';
  const rawRate = parseFloat(url.searchParams.get('rate') || '1.0');
  const rate = Number.isFinite(rawRate) ? Math.min(1.5, Math.max(0.65, rawRate)) : 1.0;

  if (!text) {
    return new Response('Missing text', { status: 400 });
  }

  const voice = VOICE_MAP[lang] || (lang.startsWith('zh') ? VOICE_MAP['zh-CN'] : VOICE_MAP['vi-VN']);

  try {
    const tts = new MsEdgeTTS({ connectionTimeoutMs: 8000, synthesisTimeoutMs: 15000 });
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(text, { rate });
    const chunks = [];
    await new Promise((resolve, reject) => {
      audioStream.on('data', (chunk) => chunks.push(chunk));
      audioStream.on('close', resolve);
      audioStream.on('end', resolve);
      audioStream.on('error', reject);
    });

    const audioBuffer = Buffer.concat(chunks);
    return new Response(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400',
        'X-TTS-Voice': voice
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err?.message || err) }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
};
