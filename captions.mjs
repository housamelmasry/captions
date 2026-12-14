// Usage: GROQ_API_KEY=xxx node captions.mjs audio.m4a
// Needs Node 20+. No npm install.
import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";

const file = process.argv[2];
const key = process.env.GROQ_API_KEY;
if (!file || !key) {
  console.error("Usage: GROQ_API_KEY=xxx node captions.mjs audio.m4a");
  process.exit(1);
}

const form = new FormData();
form.append("file", new Blob([await readFile(file)]), basename(file));
form.append("model", "whisper-large-v3");
form.append("language", "ar");
form.append("response_format", "verbose_json");
form.append("timestamp_granularities[]", "word");

const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
  method: "POST",
  headers: { Authorization: `Bearer ${key}` },
  body: form,
});
if (!res.ok) {
  console.error(res.status, await res.text());
  process.exit(1);
}

const { words = [] } = await res.json();
if (!words.length) {
  console.error("No words returned.");
  process.exit(1);
}

// Remotion: milliseconds
const remotion = words.map((w) => {
  const startMs = Math.round(w.start * 1000);
  const endMs = Math.round(w.end * 1000);
  return {
    text: " " + w.word.trim(),
    startMs,
    endMs,
    timestampMs: Math.round((startMs + endMs) / 2),
    confidence: null,
  };
});

// HyperFrames: seconds
const hyperframes = words.map((w) => ({
  text: w.word.trim(),
  start: w.start,
  end: w.end,
}));

await writeFile("captions.json", JSON.stringify(remotion, null, 2));
await writeFile("transcript.json", JSON.stringify(hyperframes, null, 2));
console.log(`${words.length} words -> captions.json, transcript.json`);
