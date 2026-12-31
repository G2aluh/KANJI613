let activeAudio: HTMLAudioElement | null = null;
const audioCache = new Map<string, string>();

function cleanJapaneseText(text: string): string {
  return text
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[～~]/g, "")
    .replace(/[／/]/g, "、")
    .replace(/[.．]/g, "")
    .trim();
}

function speakWithWebSpeech(cleaned: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (synth.paused) {
      synth.resume();
    }

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = "ja-JP";
    utterance.rate = 0.9;

    const voices = synth.getVoices();
    const jaVoice = voices.find(
      (v) => v.lang.toLowerCase() === "ja-jp" || v.lang.toLowerCase().startsWith("ja")
    );
    if (jaVoice) {
      utterance.voice = jaVoice;
    }

    // Small delay prevents Chrome from dropping the utterance right after cancel()
    window.setTimeout(() => {
      try {
        synth.speak(utterance);
      } catch {
        // Ignore synthesis failures
      }
    }, 50);
  } catch {
    // Ignore speech synthesis errors on unsupported browsers
  }
}

export function speakJapanese(text: string): void {
  if (typeof window === "undefined") {
    return;
  }

  const cleaned = cleanJapaneseText(text);
  if (!cleaned) return;

  // Stop any previously playing audio
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore pause errors
    }
    activeAudio = null;
  }

  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  // Primary: server-proxied Japanese MP3 audio (works even without local ja-JP voices)
  const url =
    audioCache.get(cleaned) ?? `/api/tts?text=${encodeURIComponent(cleaned)}`;
  audioCache.set(cleaned, url);

  const audio = new Audio(url);
  activeAudio = audio;

  const fallback = () => {
    if (activeAudio === audio) {
      activeAudio = null;
    }
    speakWithWebSpeech(cleaned);
  };

  audio.addEventListener("error", fallback, { once: true });

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      fallback();
    });
  }
}
