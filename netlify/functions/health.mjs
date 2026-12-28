export default async () => {
  return new Response(
    JSON.stringify({
      ok: true,
      tts: true,
      aiTranslate: Boolean(process.env.GEMINI_API_KEY)
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    }
  );
};
