import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const rawText = request.nextUrl.searchParams.get("text") ?? "";
  const text = rawText
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[～~]/g, "")
    .replace(/[／/]/g, "、")
    .replace(/[.．]/g, "")
    .trim()
    .slice(0, 60);

  if (!text) {
    return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
  }

  const ttsUrl = new URL("https://translate.google.com/translate_tts");
  ttsUrl.searchParams.set("ie", "UTF-8");
  ttsUrl.searchParams.set("tl", "ja");
  ttsUrl.searchParams.set("client", "tw-ob");
  ttsUrl.searchParams.set("q", text);

  try {
    const upstream = await fetch(ttsUrl.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
      next: { revalidate: 86400 * 7 },
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Upstream TTS unavailable" },
        { status: 502 }
      );
    }

    const audioBuffer = await upstream.arrayBuffer();

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=604800, immutable",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch TTS audio" },
      { status: 502 }
    );
  }
}
