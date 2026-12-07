# รูปแบบไฟล์เนื้อหา (content schema) — english-ielts

เอกสารนี้คือ "สัญญา" ระหว่างโค้ดแอป (`js/`) กับไฟล์เนื้อหา (`content/`) ทุกคนที่เขียนไฟล์ฝั่งใดฝั่งหนึ่งต้องยึดตามนี้
ถ้าจำเป็นต้องเปลี่ยน ให้แก้เอกสารนี้ก่อนและแจ้งดยุก

## หลักทั่วไป

- ไฟล์เนื้อหาเป็น ES module (`.js`) ที่ `export default` ออบเจกต์ข้อมูลล้วน ไม่มีโค้ด ไม่มี import อื่น (ยกเว้น `index.js` ที่รวมไฟล์ย่อย)
- ข้อความยาวใช้ template literal (backtick) เพื่อเลี่ยงปัญหาเครื่องหมาย `'` ห้ามมี `${` ในเนื้อหา
- ภาษา: เนื้อหา/โจทย์เป็นภาษาอังกฤษ · คำอธิบาย/คำแนะนำ (ฟิลด์ที่ลงท้าย `Th`) เป็นภาษาไทย
- **เนื้อหาทั้งหมดแต่งขึ้นใหม่** ห้ามคัดลอกหรือดัดแปลงใกล้เคียงจากหนังสือ Cambridge IELTS, ข้อสอบจริง, เว็บเตรียมสอบ หรือแหล่งที่มีลิขสิทธิ์ ห้ามคัดลอก band descriptors ทางการ (ให้เขียนสรุปด้วยคำของเราเอง)
- ห้ามใส่ชื่อแบรนด์/โลโก้ British Council, IDP, Cambridge ในเนื้อหา
- `id` ไม่ซ้ำกันภายในไฟล์ของมัน

## 1) `content/levels.js` — คำอธิบายระดับ CEFR

```js
export default {
  A1: { nameTh: 'เริ่มต้น', summaryTh: '...', canDoTh: ['...'], focusTh: ['...'], ieltsApproxTh: 'ยังไม่พร้อมสอบ ...' },
  A2: { ... }, B1: { ... }, B2: { ... }, C1: { ... },
};
```
`canDoTh` 3–5 ข้อ (ทำอะไรได้แล้ว) · `focusTh` 3–5 ข้อ (ควรเรียนอะไรต่อ) · `ieltsApproxTh` แบนด์ IELTS ที่ใกล้เคียงแบบคร่าวๆ พร้อมคำว่า "ประมาณ"

## 2) `content/placement.js` — แบบทดสอบวัดระดับ A1–C1

```js
export default {
  version: 1,
  questions: [
    {
      id: 'p01',
      level: 'A1',               // 'A1'|'A2'|'B1'|'B2'|'C1'
      skill: 'grammar',          // 'grammar'|'vocab'|'reading'|'listening'
      prompt: `She ___ a teacher.`,
      passage: `...`,            // ไม่บังคับ: ข้อความสั้นให้อ่าน (skill reading)
      audio: `...`,              // ไม่บังคับ: ข้อความที่แอปอ่านออกเสียงด้วย TTS (skill listening) — ห้ามแสดงเป็นตัวอักษรก่อนตอบ
      options: ['am', 'is', 'are', 'be'],   // 4 ตัวเลือกเสมอ
      answer: 1,                 // index ของคำตอบที่ถูก (0–3)
      explainTh: 'ประธานเอกพจน์บุรุษที่ 3 ใช้ is',
    },
  ],
};
```
- รวม **40 ข้อ: ระดับละ 8 ข้อ** (ต่อระดับ: grammar 3, vocab 2, reading 2, listening 1) เรียงจากง่ายไปยาก A1→C1
- คำตอบที่ถูกกระจายตำแหน่ง (ไม่ใช่ตัวเลือกแรกเสมอ)
- กฎให้คะแนน (โค้ดแอปทำ ไม่ต้องใส่ในไฟล์): ระดับที่ได้ = ระดับสูงสุด L ที่ทุกระดับตั้งแต่ A1 ถึง L ตอบถูก ≥ 5/8

## 3) `content/vocab-starter.js` — ชุดคำศัพท์เริ่มต้นสำหรับทบทวน (spaced repetition)

```js
export default {
  deckId: 'starter',
  titleTh: 'คำศัพท์เริ่มต้น',
  cards: [
    { id: 'v001', word: 'reliable', pos: 'adj', level: 'B1', meaningTh: 'ไว้ใจได้', example: `The bus service here is very reliable.`, topic: 'general' },
  ],
};
```
- 60 คำ: A2 10, B1 20, B2 20, C1 10 · เน้นคำที่ใช้บ่อยใน IELTS (การศึกษา สิ่งแวดล้อม เทคโนโลยี สุขภาพ งาน เมือง ฯลฯ) · ประโยคตัวอย่างแต่งเอง

## 4) `content/rubric.js` — เกณฑ์ตรวจเอง Writing/Speaking

```js
export default {
  disclaimerTh: 'เกณฑ์นี้เป็นสรุปแบบย่อเพื่อฝึกตรวจเอง ไม่ใช่เกณฑ์ทางการ ...',
  writing: [
    {
      key: 'TR',
      nameEn: 'Task Achievement / Task Response',
      nameTh: 'ตอบโจทย์ครบ',
      checklistTh: ['ตอบทุกส่วนของโจทย์', '...'],      // 4–6 ข้อ ใช้ติ๊กตรวจเอง
      bandsTh: { 9: '...', 8: '...', 7: '...', 6: '...', 5: '...', 4: '...' }, // อธิบายสั้นๆ ด้วยคำของเราเอง
      task1NoteTh: 'Task 1: ...',   // ไม่บังคับ: ความต่างของ Task 1
    },
    // key: 'CC' Coherence & Cohesion, 'LR' Lexical Resource, 'GRA' Grammatical Range & Accuracy
  ],
  speaking: [
    // key: 'FC' Fluency & Coherence, 'LR', 'GRA', 'P' Pronunciation — รูปแบบเดียวกัน (ไม่มี task1NoteTh)
  ],
};
```

## 5) ชุด IELTS: `content/ielts/<setId>/`

ไฟล์: `index.js` (รวม), `listening.js`, `reading.js`, `writing.js`, `speaking.js` — แต่ละไฟล์ `export default` ส่วนของตัวเอง

```js
// content/ielts/set1/index.js
import listening from './listening.js';
import reading from './reading.js';
import writing from './writing.js';
import speaking from './speaking.js';
export default { id: 'set1', title: 'Practice Test 1', module: 'academic', listening, reading, writing, speaking };
```

รายการชุดทั้งหมดอยู่ที่ `content/ielts/sets.js`:
```js
import set1 from './set1/index.js';
export default [set1];
```

### ข้อสอบย่อย (ใช้ทั้ง Listening และ Reading)

คำถามอยู่ใน "กลุ่ม" (group) ที่มีคำสั่งร่วมกัน:

```js
{
  instructions: `Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.`,
  type: 'gap',          // 'gap' | 'mcq' | 'tfng' | 'ynng' | 'match'
  wordLimit: 2,         // เฉพาะ gap: จำนวนคำสูงสุด (ตัวเลขนับเป็น 1 คำ)
  options: [            // เฉพาะ match: ตัวเลือกที่ใช้ร่วมกันในกลุ่ม
    { key: 'A', text: '...' },
  ],
  questions: [
    { id: 'L01', n: 1, prompt: `Name of the street: ______`, accept: ['Harbour Road', 'Harbour Rd'], explainTh: '...' },
  ],
}
```

ฟิลด์ `answer` ตามชนิด:
| type | ฟิลด์คำถาม | คำตอบ |
|---|---|---|
| `gap` | `prompt` มี `______` | `accept: [...]` สตริงที่ยอมรับทั้งหมด (โค้ดเทียบแบบไม่สนตัวพิมพ์เล็ก/ใหญ่ ตัดช่องว่างซ้ำ/วรรคหน้าหลัง/จุดท้าย) ใส่รูปตัวเลขและตัวอักษรถ้ามีทั้งสองแบบ เช่น `['15', 'fifteen']` |
| `mcq` | `prompt`, `options: ['...', '...', '...']` (3–4 ข้อ) | `answer: 'A'` (ตัวอักษรตามลำดับตัวเลือก A, B, C, D) |
| `tfng` | `prompt` (ข้อความให้ตัดสิน) | `answer: 'TRUE' \| 'FALSE' \| 'NOT GIVEN'` |
| `ynng` | `prompt` | `answer: 'YES' \| 'NO' \| 'NOT GIVEN'` |
| `match` | `prompt` (เช่น "Paragraph B") | `answer: 'C'` (key จาก `options` ของกลุ่ม) |

ทุกคำถามมี `explainTh` (เหตุผลสั้นๆ ภาษาไทย ชี้ว่าคำตอบอยู่ตรงไหน) · `n` นับ 1–40 ต่อเนื่องทั้งพาร์ท Listening (และแยกนับ 1–40 ของ Reading) · `id` Listening = `L01`–`L40`, Reading = `R01`–`R40`

### `listening.js`

```js
export default {
  minutes: 30,
  parts: [
    {
      id: 'part1',
      title: 'Part 1',
      context: `You will hear a phone call between ...`,   // แสดงก่อนฟัง
      contextTh: '...',
      script: [
        { speaker: 'Receptionist', voice: 'f', text: `Good morning, ...` },  // voice: 'f' | 'm'
        { speaker: 'Caller', voice: 'm', text: `...` },
      ],
      groups: [ /* กลุ่มคำถาม ตามรูปแบบด้านบน */ ],
    },
    // part2 (บรรยายคนเดียว เรื่องชีวิตประจำวัน), part3 (สนทนาเรื่องการเรียน 2–3 คน), part4 (บรรยายวิชาการคนเดียว)
  ],
};
```
- 4 พาร์ท พาร์ทละ 10 ข้อ = 40 ข้อ · คำตอบปรากฏตามลำดับในบทพูด · บทพูดพาร์ทละ ~450–750 คำ (TTS อ่านทีละบรรทัด)
- ห้ามใช้ตัวสะกดที่ TTS อ่านผิดง่ายในจุดที่เป็นคำตอบ (ถ้ามีการสะกดชื่อ ให้เขียนในบทพูดเป็น `H-A-R-T` แล้วโค้ดอ่านทีละตัว)

### `reading.js`

```js
export default {
  minutes: 60,
  passages: [
    {
      id: 'passage1',
      title: `...`,
      paragraphs: [ { label: 'A', text: `...` }, { label: 'B', text: `...` } ],
      groups: [ /* กลุ่มคำถาม */ ],
    },
  ],
};
```
- 3 บทความ (13 + 13 + 14 = 40 ข้อ) ยาวบทละ ~650–900 คำ ยากขึ้นตามลำดับ · แบบ Academic (บทความเชิงวิชาการทั่วไป)
- ใช้ชนิดคำถามให้หลากหลาย: tfng, ynng, mcq, gap (sentence/summary completion), match (matching headings หรือ matching information)

### `writing.js`

```js
export default {
  task1: {
    minutes: 20, minWords: 150,
    prompt: `The chart below shows ... Summarise the information by selecting and reporting the main features, and make comparisons where relevant.`,
    chart: {
      type: 'bar',            // 'bar' | 'line' | 'table'
      title: `...`, unit: '%', xLabel: `...`, yLabel: `...`,
      categories: ['2000', '2005', '2010'],
      series: [ { name: 'Country A', values: [10, 20, 30] } ],
      // type 'table' ใช้ columns: [...], rows: [[...], ...] แทน categories/series
    },
    samples: [ { band: 5, text: `...`, notesTh: '...' }, { band: 6.5, ... }, { band: 8, ... } ],
  },
  task2: {
    minutes: 40, minWords: 250,
    prompt: `Some people believe ... To what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words.`,
    samples: [ { band: 5, ... }, { band: 6.5, ... }, { band: 8, ... } ],
  },
};
```
`notesTh` อธิบายว่าทำไมได้แบนด์นั้น แยกตาม 4 เกณฑ์ (TR/CC/LR/GRA) ให้เห็นความต่างระหว่างแบนด์

### `speaking.js`

```js
export default {
  part1: { minutes: 5, topics: [ { topic: 'Hometown', questions: ['...', '...'] } ] },   // 2–3 หัวข้อ หัวข้อละ 3–4 คำถาม
  part2: {
    prepSeconds: 60, talkSeconds: 120,
    cue: { title: `Describe a ...`, bullets: ['what ...', 'when ...', 'who ...'], last: `and explain why ...` },
    followUp: ['...'],          // 1–2 คำถามปิดท้าย
  },
  part3: { minutes: 5, questions: ['...'] },   // 5–6 คำถามต่อยอดจาก part 2
  samples: [ { part: 2, band: 5, text: `...`, notesTh: '...' }, { part: 2, band: 6.5, ... }, { part: 2, band: 8, ... } ],
};
```

## การตรวจไฟล์เนื้อหา

เทสต์ใน `tests/content*.test.mjs` ต้องตรวจ: import ได้, จำนวนข้อครบ, `id` ไม่ซ้ำ, `answer` อยู่ในช่วง/ค่าที่อนุญาต, `n` ต่อเนื่อง 1–40, gap มี `accept` อย่างน้อย 1 และทุกค่าใน `accept` ไม่เกิน `wordLimit` คำ, match มี key ที่อยู่ใน `options`, ไม่มี `${` ในข้อความ
