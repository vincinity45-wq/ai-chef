export default async function handler(req, res) {
  try {
    const { ingredients } = req.body;

    if (!ingredients) {
      return res.status(400).json({ error: "재료 없음" });
    }

    const r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: `다음 재료로 요리 레시피 만들어줘: ${ingredients}`
      })
    });

    const data = await r.json();

    let text = "결과 없음";

// 1순위: 최신 필드
if (data.output_text) {
  text = data.output_text;
}
// 2순위: 기존 구조
else if (data.output?.[0]?.content?.[0]?.text) {
  text = data.output[0].content[0].text;
}

    res.status(200).json({ recipe: text });

  } catch (e) {
    res.status(500).json({ error: "서버 에러" });
  }
}
