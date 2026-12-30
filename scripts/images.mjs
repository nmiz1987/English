// Prepares public/img from the teacher's slides (unzipped pptx) and Fluent emoji.
// usage: node scripts/images.mjs <pptx media dir> <fluent assets dir>
import fs from 'node:fs'; import {execFileSync as x} from 'node:child_process'
const [media, emoji]=process.argv.slice(2), files=fs.readdirSync(media)
for(const w of JSON.parse(fs.readFileSync('src/words.json'))){
  const out=`public/img/${w.id}.webp`
  if(w.e) fs.copyFileSync(`${emoji}/${w.e}.webp`,out)
  else if(w.s){ const f=files.find(f=>f.startsWith(`image${w.s}.`))
    x('convert',[`${media}/${f}`,'-auto-orient','-background','white','-flatten','-resize','640x480^','-gravity',w.id==='grandparents'?'north':'center','-extent','640x480','-quality','78',out]) }
}
