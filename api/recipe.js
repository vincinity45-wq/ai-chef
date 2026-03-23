export default async function handler(req, res) {
  try {
    // 1. POST 체크
    if (req.method !== "POST") {
      return res.status(405).json({ error: "POST만 가능" });
    }

    const { ingredients } = req.body;

    // 2. 입력값 체크
    if (!ingredients) {
      return res.status(400).json({ error: "재료 없음" });
    }

    // 3. OpenAI 호출
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: `다음 재료로 요리 레시피 만들어줘:\n${ingredients}\n\n[형식]\n- 요리명\n- 재료\n- 조리법`
      })
    });

    // 4. 응답 실패 처리
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText });
    }

    const data = await response.json();

    // 🔥 5. 모든 경우 대응 (핵심)
    let text = null;

    // 케이스 1 (가장 최신)
    if (data.output_text) {
      text = data.output_text;
    }

    // 케이스 2
    else if (Array.isArray(data.output)) {
      for (const item of data.output) {
        if (item.content) {
          for (const c of item.content) {
            if (c.text) {
              text = c.text;
              break;
            }
          }
        }
        if (text) break;
      }
    }

    // 케이스 3 (예외 fallback)
    if (!text) {
      text = JSON.stringify(data);
    }

    // 6. 반환
    res.status(200).json({ 
  recipe: text || "❌ 레시피 생성 실패 (응답 없음)"
});

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "서버 에러" });
  }
}
