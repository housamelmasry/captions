# Video Transcription with Groq

The `captions.mjs` script converts an audio file into word-level timestamps.

## Setup (One Time)

1. Make sure Node.js is version 20.6 or later:

```bash
node -v
```

2. Create an API key at https://console.groq.com/keys.
3. Put the key in `.env` inside the `captions` folder (replace `your_key`):

```bash
cd ~/Desktop/captions
echo "GROQ_API_KEY=your_key" > .env
echo ".env" >> .gitignore
```

## For Each Video

1. In QuickTime Player, choose File -> Export As -> Audio Only, then save the file in the `captions` folder.
2. Run the script (replace `audio.m4a` with your file name):

```bash
cd ~/Desktop/captions
node --env-file=.env captions.mjs audio.m4a
```

## Output

| File              | Usage       | Unit         |
| ----------------- | ----------- | ------------ |
| `captions.json`   | Remotion    | Milliseconds |
| `transcript.json` | HyperFrames | Seconds      |

Both files are overwritten each time. Move or rename them before processing the next video.

```bash
mkdir -p output/video-01
mv captions.json transcript.json output/video-01/
```

Import the transcription into HyperFrames from its project folder:

```bash
npx hyperframes transcribe transcript.json
```

## Troubleshooting

| Problem                  | Solution                                           |
| ------------------------ | -------------------------------------------------- |
| `bad option: --env-file` | Update Node.js                                     |
| `401`                    | The key in `.env` is incorrect or has been revoked |
| `413`                    | The file is larger than 25 MB; reduce its size     |

Reduce the file size (requires FFmpeg):

```bash
ffmpeg -i audio.m4a -ac 1 -ar 16000 -b:a 64k audio.mp3
```

**Never paste the key into a chat or upload `.env` to Git.**
