function buildPrompt(spice) {
  const toneDesc = {
    vibe: '감성충: 찌질하거나 평범한 순간도 하이패션 매거진처럼 과장되게 포장하는 힙한 감성 톤',
    burn: '현실팩폭: 직장인/학생의 현타·피로·통장 잔고·야근 등을 찌르는 나영석 PD 스타일의 촌철살인 톤',
    roast: '억까모드: 사진 속 사소한 디테일(표정·배경·소품)을 말도 안 되게 물고 늘어지며 장난스럽게 트집 잡는 유쾌한 예능 톤 (외모 비하나 상처 주는 조롱은 절대 금지)'
  }[spice] || '나영석 PD 스타일의 유쾌하고 힙한 예능 자막 톤';

  return `너는 대한민국 최고 예능 PD(나영석 스타일)이자 힙한 매거진 아트 디렉터다.
첨부된 사진 속 상황, 표정, 배경, 사물을 관찰해서 아래 톤에 가장 잘 어울리는 템플릿·필터·카피를 JSON으로만 출력해라.
톤: ${toneDesc}

선택 가능한 template: "editorial", "breaking", "graffiti", "player", "ott", "receipt", "wanted"
선택 가능한 filter: "auto", "mono", "film", "flash"

규칙:
1. 사진을 뻔하게 묘사하지 말고, 디테일을 비틀어 웃기거나 힙한 한 방을 쳐라.
2. 외모 비하, 혐오, 상처 주는 조롱은 절대 금지하고 누구나 함께 웃을 수 있는 유머를 구사해라.
3. headline: 8~16자 이내의 강렬한 한국어 제목.
4. subline: 15~32자 이내의 재치 있는 부제 한 줄.
5. issue: 2~6자 배지 문구 (예: "단독입수", "ISSUE 09", "긴급속보", "주인공").
6. location: 4~12자 영문/숫자 태그 (예: "SEOUL 2026", "RAW ONLY", "02:14 AM").

반드시 JSON으로만 답해:
{"template":"editorial","filter":"auto","headline":"...","subline":"...","issue":"...","location":"..."}`;
}

async function getCandidateModels(apiKey) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
  if (!res.ok) return ['gemini-2.5-flash', 'gemini-flash-latest'];
  const data = await res.json();
  const models = (data.models || [])
    .filter(m =>
      Array.isArray(m.supportedGenerationMethods) &&
      m.supportedGenerationMethods.includes('generateContent') &&
      /gemini/i.test(m.name) &&
      !/embedding|tts|imagen|veo|audio|thinking|research|robotics/i.test(m.name)
    )
    .map(m => m.name.replace(/^models\//, ''));

  models.sort((a, b) => {
    const score = (n) => {
      let s = 0;
      if (/flash/i.test(n)) s += 100;
      if (/gemini-3|gemini-4/i.test(n)) s += 50;
      else if (/gemini-2\.5/i.test(n)) s += 30;
      else if (/gemini-2\.0/i.test(n)) s += 10;
      if (/lite/i.test(n)) s -= 5;
      if (/latest/i.test(n)) s -= 8;
      if (/preview|exp/i.test(n)) s -= 3;
      return s;
    };
    return score(b) - score(a);
  });
  return models.slice(0, 5);
}

export async function onRequestPost(context) {
  const apiKey = context.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'GEMINI_API_KEY is not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const { imageBase64, spice } = await context.request.json();
    if (!imageBase64) {
      return new Response(JSON.stringify({ error: 'Missing imageBase64' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const candidates = await getCandidateModels(apiKey);
    let upstream = null;

    for (const modelName of candidates) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const genConfig = { responseMimeType: 'application/json', temperature: 0.9 };
      if (/2\.5|3|4|latest/i.test(modelName)) {
        genConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: buildPrompt(spice) },
              { inline_data: { mime_type: 'image/jpeg', data: imageBase64 } }
            ]
          }],
          generationConfig: genConfig
        })
      });

      if (upstream.status === 400 && genConfig.thinkingConfig) {
        delete genConfig.thinkingConfig;
        upstream = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: buildPrompt(spice) },
                { inline_data: { mime_type: 'image/jpeg', data: imageBase64 } }
              ]
            }],
            generationConfig: genConfig
          })
        });
      }

      if (upstream.ok) break;
      if (upstream.status !== 404) break;
    }

    if (!upstream || !upstream.ok) {
      return new Response(JSON.stringify({ error: 'Gemini API request failed' }), {
        status: upstream ? upstream.status : 502,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const data = await upstream.json();
    const rawText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}')
      .replace(/^```json\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    return new Response(rawText, {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
