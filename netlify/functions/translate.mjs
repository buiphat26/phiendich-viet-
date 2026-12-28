export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'GEMINI_API_KEY not configured' }), {
      status: 501,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  try {
    const { text, dir = 'vi-zh', script = 's', context = 'daily', glossary = [] } = await req.json();
    const clean = String(text || '').trim();
    if (!clean) {
      return new Response(JSON.stringify({ error: 'Empty text' }), { status: 400 });
    }

    const target = dir === 'vi-zh'
      ? (script === 't' ? 'Traditional Chinese (Taiwan)' : 'Simplified Chinese')
      : 'Vietnamese';

    const glossaryNote = Array.isArray(glossary) && glossary.length
      ? 'Mandatory terminology: ' + glossary.slice(0, 30).map((g) => `${g.vi} = ${g.zh}`).join('; ')
      : '';

    const prompt = [
      `You are a live simultaneous interpreter. Translate into natural spoken ${target}.`,
      `Context: ${context}.`,
      glossaryNote,
      'Output ONLY the translation text, with no quotes, notes, or pinyin.',
      `Text: ${clean}`
    ].filter(Boolean).join('\n');

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 256 }
        })
      }
    );

    if (!res.ok) {
      throw new Error('Gemini API HTTP ' + res.status);
    }

    const json = await res.json();
    const translated = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!translated) throw new Error('Empty AI output');

    return new Response(JSON.stringify({ translated, model }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err?.message || err) }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
};
