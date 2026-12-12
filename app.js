const nav = document.querySelector('nav');
const cards = document.querySelector('section');
const title = document.querySelector('h2');

function illustration(kind) {
  const coast = '<path fill="#209cd5" d="M0 115H360V200H0"/><path fill="#7ce5e2" d="M0 143Q200 167 360 130V200H0"/><path fill="#ffe1a7" d="M0 155Q190 197 360 153V200H0"/>';
  const roof = '<path fill="#203855" d="M-137 0Q-65 4-43-26H43Q65 4 137 0L116 12H-116Z"/><path fill="#236959" d="M-115 12H115L104 21H-104Z"/>';
  const house = '<path fill="#ad4336" d="M-103 20H103V65H-103"/><path stroke="#205549" stroke-width="31" stroke-dasharray="28 10" d="M-90 43H100"/>';
  const scenes = {
    화산:coast+'<path fill="#485663" d="M22 145L88 105L101 69L145 77L192 63L245 72L270 128L330 145Z"/><path fill="#71ad51" d="M22 145L88 105L101 69L145 77L192 63L245 72L223 85L170 89L113 122Z"/>',
    사찰:`<g transform="translate(180 83)">${house}${roof}<path fill="#dfd4bf" d="M-125 65H125V93H-125Z"/><path fill="#fff1da" d="M-21 65H21L49 113H-49Z"/></g>`,
    천문대:'<path fill="#d6c5a7" stroke="#a28c70" stroke-width="3" d="M151 49H209Q202 120 235 175H125Q158 120 151 49ZM144 39H216V49H144ZM118 175H242V185H118Z M151 67H209M149 85H211M146 103H214M142 121H218M137 139H223M132 157H228"/><path fill="#514837" d="M169 94H191V118H169Z"/>',
    궁궐: `<g transform="translate(180 111)">${house}${roof}<g transform="translate(0 -37) scale(.79)">${house}${roof}</g>${roof}<path fill="#f5dfb3" d="M-122 65H122V89H-122"/><path fill="#fff3d9" d="M-29 65H29L47 89H-47"/></g>`,
    박물관:'<path fill="#e4cfae" d="M28 177V85L332 67V177H215V112H143V177Z"/><path fill="#50657a" d="M28 119H143V169H28M215 102H332V155H215"/><path fill="#fff2d5" d="M16 86L341 64V78L16 100"/><path fill="#65bdd3" d="M0 180H360V200H0"/>',
    전망대:'<path fill="#fffbef" d="M171 168L177 79H185L191 168"/><path fill="#df5041" d="M179 66V12H183V66M165 65H197V81H165"/><path fill="#253d61" d="M161 60H201L198 73H164M170 56V49H192V56"/><path fill="#215967" d="M0 200Q180 85 360 200"/>',
    해변:coast+'<path stroke="#945d38" stroke-width="5" d="M95 99V181"/><path fill="#fb624b" d="M31 112Q95 29 159 112Z"/><path fill="white" d="M69 112Q95 29 121 112Z"/>',
    해안:coast+'<path fill="#475969" d="M0 93L109 101L136 149L183 184L0 200"/><path fill="#fff" d="M57 100L65 43H81L88 100"/><path fill="#ec5047" d="M55 47L73 30L91 47M60 65H86V76H60"/>',
    마을:Array.from({length:24},(_,i)=>`<g transform="translate(${i%8*46} ${65+Math.floor(i/8)*40+i%8*6})"><rect width="46" height="60" fill="${['#ffc963','#f68775','#559acb','#ffe3cf','#65d2c2'][i%5]}"/><path fill="#304769" d="M6 8H19V23H6M26 8H39V23H26"/></g>`).join(''),
    고택:`<g transform="translate(180 112)">${house}${roof}</g>`,
    누각:`<g transform="translate(180 95) scale(.74)">${roof}<path stroke="#b54936" stroke-width="10" d="M-98 20V85M98 20V85M-35 20V85M35 20V85"/></g><path fill="#55adca" d="M0 162H360V200H0"/>`,
    거리:coast+'<path fill="#fffcf4" d="M97 85H189V123Q189 170 143 170T97 123Z"/><circle cx="197" cy="112" r="19" fill="none" stroke="white" stroke-width="10"/><ellipse cx="143" cy="86" rx="44" ry="9" fill="#663b24"/>'
  };
  const sky = kind === '전망대' ? '#ffb390' : kind === '박물관' ? '#99dcd5' : '#83cefa';
  return `<svg viewBox="0 0 360 200" aria-hidden="true">
    <rect width="360" height="200" fill="${sky}"/>
    <circle cx="277" cy="53" r="31" fill="#ffdf86"/>
    <path fill="#ffffffbf" d="M18 59Q25 41 45 45A22 22 0 0 1 88 45Q111 42 115 59"/>
    <path fill="#5496a8" d="M0 105L75 69L185 142L321 85L360 109V200H0"/>
    <path fill="#318775" d="M0 117Q118 154 199 148T360 116V200H0"/>
    ${scenes[kind] || coast}</svg>`;
}

const indoor = document.querySelector('#indoor');
let indoorOnly = false;

function show(region, places) {
  indoor.setAttribute('aria-pressed', indoorOnly);
  indoor.onclick = () => {
    indoorOnly = !indoorOnly;
    show(region, places);
  };
  for (const button of nav.children) {
    button.setAttribute('aria-pressed', button.textContent === region);
  }
  const matches = places.filter(place => place.region === region && (!indoorOnly || place.indoor));
  const count = document.createElement('small');
  count.textContent = matches.length + '곳';
  title.replaceChildren(region + ' 추천 여행지', count);
  cards.replaceChildren();
  if (!matches.length) {
    cards.textContent = indoorOnly
      ? '등록된 실내 여행지가 없어요. ‘실내만’을 끄면 전체 여행지를 볼 수 있어요.'
      : region + ' 여행지는 준비 중이에요. 다른 지역을 골라 보세요.';
  }
  for (const place of matches) {
    const card = document.createElement('a');
    card.innerHTML = '<article><span></span><h3></h3><p></p></article>';
    const photo = new Image();
    photo.alt = '';
    photo.onerror = () => {
      photo.remove();
      card.insertAdjacentHTML('afterbegin', illustration(place.kind));
    };
    photo.src = place.image;
    card.prepend(photo);
    card.querySelector('span').textContent = place.kind;
    card.querySelector('h3').textContent = place.name;
    card.querySelector('p').textContent = place.desc;
    if (place.source.startsWith('https://')) {
      card.href = place.source;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
    }
    cards.append(card);
  }
}

async function start() {
  const {regions, places} = location.protocol === 'file:'
    ? JSON.parse(document.querySelector('#snapshot').textContent)
    : await (await fetch('data/places.json')).json();
  for (const region of regions) {
    const button = document.createElement('button');
    button.textContent = region;
    button.onclick = () => show(region, places);
    nav.append(button);
  }
  show(regions[0], places);
}

start().catch(() => {
  cards.textContent = '여행지 정보를 불러오지 못했어요. 새로고침해 주세요.';
});
