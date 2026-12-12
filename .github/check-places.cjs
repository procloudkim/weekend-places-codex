const { readFile } = require('node:fs/promises');
const { chromium } = require('playwright-core');

async function checkImage(page, src) {
  if (typeof src !== 'string' || !src.trim()) throw Error('주소 누락');
  if (/^images\/[\w가-힣.-]+\.svg$/i.test(src)) {
    src = 'data:image/svg+xml;base64,' + await readFile(src, 'base64');
  } else if (!['https:', 'http:'].includes(new URL(src).protocol)) {
    throw Error('웹 이미지 주소 또는 images 폴더의 SVG 경로가 필요합니다');
  }
  await page.evaluate(async url => {
    const image = new Image();
    image.src = url;
    await Promise.race([
      image.decode(),
      new Promise((_, reject) => setTimeout(() => reject(Error('20초 초과')), 20000))
    ]);
    if (!image.naturalWidth || !image.naturalHeight) throw Error('이미지 크기 오류');
  }, src);
}

async function main() {
  const { places } = JSON.parse(await readFile('data/places.json', 'utf8'));
  if (!Array.isArray(places) || !places.length) throw Error('places 배열이 없거나 비어 있습니다');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    page.on('response', response => {
      if (response.status() >= 400) console.error('HTTP', response.status(), response.url());
    });
    const errors = [];
    for (const [i, place] of places.entries()) {
      const label = `places[${i}] (${place?.name || '이름 없음'})`;
      for (const key of ['region', 'name', 'desc']) {
        if (typeof place?.[key] !== 'string' || !place[key].trim()) errors.push(`${label}: ${key} 누락 또는 빈 문자열`);
      }
      if (typeof place?.desc === 'string') {
        const length = [...place.desc].length;
        if (length > 30) errors.push(`${label}: desc는 공백 포함 30자 이내여야 합니다 (현재 ${length}자)`);
      }
      if (typeof place?.indoor !== 'boolean') errors.push(`${label}: indoor는 true 또는 false여야 합니다`);
      try {
        await checkImage(page, place?.image);
      } catch (error) {
        errors.push(`${label}: image ${place?.image ?? ''} - ${error.message}`);
      }
    }
    if (errors.length) throw Error(errors.join('\n'));
    console.log(`여행지 ${places.length}곳의 필수 항목과 이미지 확인 완료`);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
