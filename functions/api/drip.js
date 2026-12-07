function buildPrompt(spice, lang = 'ko', avoidHeadlines = []) {
  const avoidList = Array.isArray(avoidHeadlines) && avoidHeadlines.length > 0
    ? avoidHeadlines.slice(-10).map(h => `"${String(h).slice(0, 40)}"`).join(', ')
    : '';
  if (lang === 'en') {
    const toneDescEn = {
      vibe: 'Editorial Chic: Treat even the most awkward or mundane moment like a high-fashion Vogue/Dazed cover story.',
      burn: 'Reality Check: Sharp, relatable modern humor about burnout, Monday dread, empty wallets, and chaotic adulting.',
      roast: 'Playful Roast: Exaggerate tiny funny details (a weird expression, messy background, random prop) with comedic plot twists — never body-shame or be cruel.'
    }[spice] || 'Witty, punchy magazine cover editor tone';

    return `You are a world-class magazine art director and comedy copywriter.
Observe the attached photo (situation, expression, background, objects) and output ONLY JSON for the best matching template, filter, and copy.
Tone: ${toneDescEn}

Allowed template: "editorial", "time", "national", "wanted", "secret", "polaroid", "breaking", "graffiti", "player", "ott", "receipt", "newspaper"
Allowed filter: "auto", "mono", "film", "flash"
Allowed theme: "classic", "cream", "crimson", "acid", "cobalt"

Rules:
1. [HIGHEST PRIORITY SAFETY RULE] If the photo is a memorial/funeral/hospital/solemn scene or features parents/grandparents/elderly family: regardless of selected tone, NEVER joke or trivialize death/aging, avoid "wanted" (DEAD OR ALIVE) and "breaking", and ALWAYS choose "editorial" or "player" with warm, respectful, dignified tribute copy.
2. [B-CUT KILLING POINT DIAGNOSIS] For all non-solemn photos, FIRST identify the exact visual flaw that makes this a B-cut instead of an A-cut: e.g. someone cropped half-off at the edge of a group shot, closed/blinking eyes, motion blur, harsh flash, awkward background photobomb, messy desk, or spilled food. Build the headline and subline around THAT specific flaw — NEVER write generic praise like "radiant smiles" or "golden memories" while ignoring the cropped person or mistake!
3. Use dramatic buildup with a funny twist or absurdly poetic contrast that makes the viewer laugh in 1 second.
4. Never use body-shaming, hate, or mean-spirited insults on any photo.
5. headline: Punchy English magazine headline (3 to 7 words).
6. subline: Witty or memorable English subline (6 to 12 words).
7. issue: Short badge text (2 to 12 chars, e.g. "EXCLUSIVE", "ISSUE 09", "CROPPED", "BREAKING").
8. location: Short uppercase tag (4 to 14 chars, e.g. "NYC 2026", "RAW ARCHIVE", "02:14 AM").

Reply ONLY with JSON (include 2 photo-specific alt captions per tone in "variants" so the user can shuffle without repeating):${avoidList ? `\nCRITICAL: Do NOT reuse or paraphrase these already-shown headlines; invent a completely fresh angle: ${avoidList}` : ''}
{"template":"editorial","theme":"classic","filter":"auto","headline":"...","subline":"...","issue":"...","location":"...","variants":{"vibe":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}],"burn":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}],"roast":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}]}}`;
  }

  const toneDesc = {
    vibe: '감성충: 찌질하거나 평범한 순간도 하이패션 매거진처럼 과장되게 포장하는 힙한 감성 톤',
    burn: '현실팩폭: 직장인/학생의 현타·피로·통장 잔고·야근 등을 찌르는 나영석 PD 스타일의 촌철살인 톤',
    roast: '억까모드: 사진 속 사소한 디테일(표정·배경·소품)을 말도 안 되게 물고 늘어지며 장난스럽게 트집 잡는 유쾌한 예능 톤 (외모 비하나 상처 주는 조롱은 절대 금지)'
  }[spice] || '나영석 PD 스타일의 유쾌하고 힙한 예능 자막 톤';

  return `너는 대한민국 최고 예능 PD(나영석 스타일)이자 힙한 매거진 아트 디렉터다.
첨부된 사진 속 상황, 표정, 배경, 사물을 관찰해서 아래 톤에 가장 잘 어울리는 템플릿·필터·카피를 JSON으로만 출력해라.
톤: ${toneDesc}

선택 가능한 template: "editorial", "time", "national", "wanted", "secret", "polaroid", "breaking", "graffiti", "player", "ott", "receipt", "newspaper"
선택 가능한 filter: "auto", "mono", "film", "flash"
선택 가능한 theme: "classic", "cream", "crimson", "acid", "cobalt"

규칙:
1. [최우선 안전 규칙] 사진이 영정사진·추모·장례·병원·엄숙한 분위기이거나 부모님/조부모님/어르신이 나온 경우: 선택된 톤과 무관하게 절대 장난치거나 죽음/노화를 희화화하지 말고, "wanted"(DEAD OR ALIVE)나 "breaking" 템플릿을 피하며, 반드시 "editorial" 또는 "player"로 따뜻하고 품격 있는 존중/기억의 문구만 작성해라.
2. [핵심: B컷 킬링 포인트 진단] 일반 사진에서는 먼저 **"유저가 왜 이 사진을 A컷이 아닌 B컷으로 골랐을까?"**를 정확히 짚어내라!
   - 예: 단체 사진 가장자리 한 명이 반쯤 잘림 → 잘린 '그 한 사람' 또는 '실패한 프레이밍'을 짚어라 (예: "오른쪽 분, 다음엔 정중앙으로", "카메라가 1명만 외면한 현장"). 절대 "삭제된 N인방"처럼 전체가 삭제된 듯한 어색한 표현을 쓰지 마라.
   - 눈 감음·반눈·흔들림·초점 나감·역광·플래시 폭발·어질러진 배경·뒤에 시선강탈 행인·쏟아진 음식 등 **사진 속 결정적 NG/아쉬움/반전 포인트**를 카피의 중심으로 삼아라.
   - 겉만 보고 "행복한 미소", "웃음의 아우라" 같은 뻔하고 평범한 칭찬은 절대 쓰지 마라.
3. 일반 일상·친구·셀카·음식 사진일 때는 극적인 과장과 앞뒤 반전(진지하게 시작해 하찮은 팩트로 꺾기), 희극적 비유를 써서 1초 만에 피식 터지게 만들어라.
4. 외모 비하, 혐오, 상처 주는 조롱은 어떤 사진에서도 절대 금지한다.
5. headline: 8~16자 이내의 강렬한 한국어 제목.
6. subline: 15~32자 이내의 재치 있거나 여운 남는 부제 한 줄.
7. issue: 2~6자 배지 문구 (예: "단독입수", "ISSUE 09", "구도참사", "주인공").
8. location: 4~12자 영문/숫자 태그 (예: "SEOUL 2026", "RAW ONLY", "02:14 AM").

반드시 JSON으로만 답해 (유저가 랜덤/톤 버튼을 누를 때 이 사진에 딱 맞는 다른 문구도 바로 볼 수 있도록 "variants"에 각 톤별 2개씩 추가해라):${avoidList ? `\n중요: 이미 나온 다음 헤드라인과 겹치거나 비슷한 말장난은 절대 쓰지 말고 완전히 새로운 관점/단어로 작성해: ${avoidList}` : ''}
{"template":"editorial","theme":"classic","filter":"auto","headline":"...","subline":"...","issue":"...","location":"...","variants":{"vibe":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}],"burn":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}],"roast":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}]}}`;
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
    const { imageBase64, spice, lang, avoidHeadlines } = await context.request.json();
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
              { text: buildPrompt(spice, lang, avoidHeadlines) },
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
                { text: buildPrompt(spice, lang, avoidHeadlines) },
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
