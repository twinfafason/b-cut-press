function buildPrompt(spice, lang = 'ko', avoidHeadlines = [], avoidTemplates = []) {
  const avoidList = Array.isArray(avoidHeadlines) && avoidHeadlines.length > 0
    ? avoidHeadlines.slice(-10).map(h => `"${String(h).slice(0, 40)}"`).join(', ')
    : '';
  const avoidTplList = Array.isArray(avoidTemplates) && avoidTemplates.length > 0
    ? avoidTemplates.slice(-3).map(t => `"${String(t)}"`).join(', ')
    : '';
  if (lang === 'en') {
    const toneDescEn = {
      vibe: 'Photo Essay: Notice tiny hidden details (light angle, background props, subtle mood) and write a hauntingly relatable, poetic one-line caption.',
      burn: 'Food & Space Critic: If food/drink is shown, act like a Michelin / Culinary Class Wars judge—praise or critique the sear, plating, textures, and give a witty star rating (e.g. ★ 4.8). If non-food, critique the space/vibe like an architecture/design critic.',
      roast: 'Playful Roast: Pinpoint the funniest or most chaotic detail in the photo (cropped edge, weird face, messy desk, photobomb) with a comedic plot twist — never body-shame or be cruel.'
    }[spice] || 'Sharp, observant photo caption & cover director';

    return `You are WITCUT — a world-class photo essayist, Michelin critic, and comedy copywriter.
Observe the attached photo closely (food details, lighting, props, expressions, framing) and output ONLY JSON for the best matching template, theme, filter, cover copy, and Instagram/Threads post caption.
Mode: ${toneDescEn}

Allowed template: "bridgerton", "editorial", "louvre", "mfa", "orsay", "stainedglass", "illuminated", "atelier", "receipt", "time", "polaroid", "newspaper", "moma", "guggenheim", "kinfolk", "film35", "postcard", "botanical", "vinyl", "cinema"
Allowed filter: "auto", "mono", "film", "flash"
Allowed theme: "classic", "rose", "regency", "champagne", "cream", "crimson", "cobalt"

Rules:
1. [HIGHEST PRIORITY SAFETY RULE] If the photo is a memorial/funeral/hospital/solemn scene or features parents/grandparents/elderly family: regardless of selected mode, NEVER joke or trivialize death/aging, and ALWAYS choose "louvre", "mfa", "bridgerton", "orsay", or "kinfolk" with warm, respectful, dignified tribute copy.
2. [SHARP VISUAL OBSERVATION] Mention specific visual details actually visible in the photo so the user feels "Whoa, how did AI notice THAT?!" Never write generic filler.
3. [TEMPLATE & THEME DIVERSITY] Do NOT default to "editorial" or "classic"! Actively match across ALL 20 curated fine-art & architectural templates & 7 luxury themes:
   - Café/desserts/flowers/portraits/romantic light: "bridgerton" (Dentelle), "atelier" (Atelier), "orsay" (Loggia), "stainedglass" (Vitrail), "illuminated" (Codex), "botanical" (Herbier), "postcard" (Veduta) with "rose", "regency", "champagne", or "cream"
   - Gallery/architecture/travel/modern art/minimalism: "louvre" (Cartouche), "mfa" (Passe-partout), "moma" (Bauhaus), "guggenheim" (Rotunda), "kinfolk" (Wabi), "editorial" (Couture)
   - Culinary/analog/editorial/cinematic/witty moments: "receipt" (Brasserie), "time" (À la Une), "polaroid" (Instantané), "newspaper" (Gazette), "film35" (Négatif), "vinyl" (Opus), "cinema" (Scène)${avoidTplList ? `\n   - AVOID these recently used templates unless strictly required by safety rule: ${avoidTplList}` : ''}
4. For "burn" (Critic) mode on food/drinks, include a star rating in issue or subline (e.g. "★ 4.9") and vivid sensory words.
5. Never use body-shaming, hate, or mean-spirited insults on any photo.
6. headline: Punchy English magazine headline (3 to 7 words).
7. subline: Witty or memorable English subline (6 to 12 words).
8. issue: Short badge text (2 to 12 chars, e.g. "★ 4.8", "EXCLUSIVE", "ISSUE 09", "CRITIC").
9. location: Short uppercase tag (4 to 14 chars, e.g. "NYC 2026", "TABLE 04", "02:14 PM").
10. igCaption: Ready-to-post 1-2 line Instagram/Threads caption tailored to this photo + 3 hashtags (e.g. #WitCut).

Reply ONLY with JSON (include 2 photo-specific alt captions per mode in "variants"):${avoidList ? `\nCRITICAL: Do NOT reuse or paraphrase these already-shown headlines; invent a completely fresh angle: ${avoidList}` : ''}
{"template":"<template_id>","theme":"<theme_id>","filter":"<filter_id>","headline":"...","subline":"...","issue":"...","location":"...","igCaption":"...","variants":{"vibe":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}],"burn":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}],"roast":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}]}}`;
  }

  const toneDesc = {
    vibe: '감성 에세이: 사진 속 사소한 빛, 구석 소품, 온도, 시선까지 소름 돋게 포착해 여운 남는 한 문장과 부제를 쓰는 포토 에세이스트 톤',
    burn: '미식·공간 비평: 음식·카페 사진이면 미슐랭/흑백요리사 심사위원처럼 재료·윤기·플레이팅·국물 색감까지 소름 돋게 짚어내며 별점(예: ★ 4.8)과 촌철살인 평론을 쓰는 톤. 음식이 아니면 공간·분위기 평론가 톤',
    roast: '예능 드립: 나영석 PD 스타일! 사진 속 결정적 웃음/NG 포인트(잘린 사람, 반눈, 어질러진 배경, 표정)를 정확히 짚어내어 1초 만에 피식 터지게 만드는 유쾌한 톤 (외모 비하·조롱 금지)'
  }[spice] || '사진 속 디테일을 소름 돋게 짚어내는 AI 컷라인 에디터 톤';

  return `너는 WITCUT의 수석 AI 에디터(포토 에세이스트 + 미식 평론가 + 대한민국 최고 예능 PD)다.
첨부된 사진 속 음식 재료, 그릇, 빛, 배경 소품, 표정, 구도를 샅샅이 관찰해서 아래 모드에 가장 잘 어울리는 템플릿·테마·필터·카피·인스타 본문을 JSON으로만 출력해라.
모드: ${toneDesc}

선택 가능한 template: "bridgerton", "editorial", "louvre", "mfa", "orsay", "stainedglass", "illuminated", "atelier", "receipt", "time", "polaroid", "newspaper", "moma", "guggenheim", "kinfolk", "film35", "postcard", "botanical", "vinyl", "cinema"
선택 가능한 filter: "auto", "mono", "film", "flash"
선택 가능한 theme: "classic", "rose", "regency", "champagne", "cream", "crimson", "cobalt"

규칙:
1. [최우선 안전 규칙] 사진이 영정사진·추모·장례·병원·엄숙한 분위기이거나 부모님/조부모님/어르신이 나온 경우: 선택된 모드와 무관하게 절대 장난치거나 죽음/노화를 희화화하지 말고, 반드시 "louvre", "mfa", "bridgerton", "orsay", 또는 "kinfolk"로 따뜻하고 품격 있는 존중/기억의 문구만 작성해라.
2. [소름 돋는 디테일 관찰] 사진 속에 실제로 보이는 사소한 디테일(예: 반찬 그릇, 김이 모락모락 나는 국물, 테이블 위 영수증, 창밖 빛, 가장자리 잘린 소품 등)을 정확히 언급해서 유저가 "와 AI가 이것까지 봤네?" 하고 소름 돋게 만들어라. 뻔하고 추상적인 칭찬은 금지.
3. [템플릿·테마 다양성 필수] 습관적으로 "editorial"이나 "classic"만 고르지 마라! 20종 아트·건축 에디토리얼 템플릿과 7종 테마를 사진 분위기에 맞게 골고루 써라:
   - 카페·디저트·꽃·인물·로맨틱한 빛: "bridgerton"(Dentelle), "atelier"(Atelier), "orsay"(Loggia), "stainedglass"(Vitrail), "illuminated"(Codex), "botanical"(Herbier), "postcard"(Veduta) + "rose"/"regency"/"champagne"/"cream" 추천
   - 갤러리·건축·여행·모던아트·여백: "louvre"(Cartouche), "mfa"(Passe-partout), "moma"(Bauhaus), "guggenheim"(Rotunda), "kinfolk"(Wabi), "editorial"(Couture)
   - 미식·아날로그·영화·일상·위트: "receipt"(Brasserie), "time"(À la Une), "polaroid"(Instantané), "newspaper"(Gazette), "film35"(Négatif), "vinyl"(Opus), "cinema"(Scène)${avoidTplList ? `\n   - 직전에 이미 쓴 다음 템플릿은 피하고 다른 템플릿을 골라라(안전 규칙 예외 제외): ${avoidTplList}` : ''}
4. 음식/카페 사진에서 "burn"(미식·공간 비평) 모드일 때는 issue 배지나 부제에 별점(예: "★ 4.8")을 포함하고, 맛/식감/온도를 생생하게 묘사해라.
5. 외모 비하, 혐오, 상처 주는 조롱은 어떤 사진에서도 절대 금지한다.
6. headline: 8~16자 이내의 강렬한 한국어 제목.
7. subline: 15~34자 이내의 소름 돋거나 재치 있는 부제 한 줄.
8. issue: 2~7자 배지 문구 (예: "★ 4.9", "오늘의픽", "ISSUE 09", "단독입수").
9. location: 4~12자 영문/숫자 태그 (예: "SEOUL 2026", "TABLE 04", "12:30 PM").
10. igCaption: 이 사진과 함께 인스타·스레드 본문에 바로 복붙할 수 있는 센스 있는 1~2줄 멘트 + 해시태그 3개(예: #위트컷 #오늘의한줄 ...).

반드시 JSON으로만 답해 (유저가 랜덤/모드 버튼을 누를 때 이 사진에 딱 맞는 다른 문구도 바로 볼 수 있도록 "variants"에 각 모드별 2개씩 추가해라):${avoidList ? `\n중요: 이미 나온 다음 헤드라인과 겹치거나 비슷한 말장난은 절대 쓰지 말고 완전히 새로운 관점/단어로 작성해: ${avoidList}` : ''}
{"template":"<template_id>","theme":"<theme_id>","filter":"<filter_id>","headline":"...","subline":"...","issue":"...","location":"...","igCaption":"...","variants":{"vibe":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}],"burn":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}],"roast":[{"h":"...","s":"...","i":"...","l":"..."},{"h":"...","s":"...","i":"...","l":"..."}]}}`;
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
    const { imageBase64, spice, lang, avoidHeadlines, avoidTemplates } = await context.request.json();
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
              { text: buildPrompt(spice, lang, avoidHeadlines, avoidTemplates) },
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
                { text: buildPrompt(spice, lang, avoidHeadlines, avoidTemplates) },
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
