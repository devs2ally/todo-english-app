// 내장 회화 문장을 Kokoro-82M(로컬 모델)으로 읽어 mp3로 만든다. 결과: app/public/audio/<문장id>.mp3
// 사용: node gen.mjs [개수]   (처음 실행하면 모델을 Hugging Face에서 받는다)
import { KokoroTTS } from 'kokoro-js'
import lamejs from '@breezystack/lamejs'
import { mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { SENTENCES } from '../../app/src/data/sentences.ts'

const out = new URL('../../app/public/audio/', import.meta.url)
mkdirSync(out, { recursive: true })
const limit = Number(process.argv[2]) || SENTENCES.length
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' })

function toMp3(samples, rate) {
  const pcm = new Int16Array(samples.length)
  for (let i = 0; i < samples.length; i++) pcm[i] = Math.max(-1, Math.min(1, samples[i])) * 32767
  const enc = new lamejs.Mp3Encoder(1, rate, 64)
  const parts = []
  for (let i = 0; i < pcm.length; i += 1152) parts.push(enc.encodeBuffer(pcm.subarray(i, i + 1152)))
  parts.push(enc.flush())
  return Buffer.concat(parts.map((p) => Buffer.from(p)))
}

let n = 0
for (const s of SENTENCES.slice(0, limit)) {
  const file = new URL(`${s.id}.mp3`, out)
  if (existsSync(file)) continue
  const audio = await tts.generate(s.en, { voice: 'af_heart' })
  writeFileSync(file, toMp3(audio.audio, audio.sampling_rate))
  if (++n % 10 === 0) console.log(`${n}개 만듦`)
}
console.log('끝', n)
