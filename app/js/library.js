/* Teacher learning library: our own lesson packs and a worksheet maker. */
const PACK_LEVELS = ['Nursery / Prep', 'Class 1', 'Class 2', 'Class 3'];
/* level, subject, title, goal, materials, steps, worksheet [[question, answer]] */
const PACKS = [
[0,'Maths','Counting 1 to 5','Count up to five objects and match them to the numeral.','Pebbles, number cards 1-5',['Count pebbles together, touching each one once.','Show a number card; children bring that many pebbles.','In pairs, one child makes a set and the other finds the card.','Ask each child to give you 3 things.'],[['Count: ● ● ●','3'],['Count: ● ● ● ● ●','5'],['Count: ● ●','2'],['Draw 4 circles.','4 circles'],['What comes after 2?','3']]],
[0,'English','The sound s','Hear and say the sound s at the start of a word.','Sun, sock and spoon (objects or pictures), sand tray',['Say the sound slowly; children copy.','Show the objects and stress the first sound.','Sort objects: starts with s, or not.','Trace the letter s in sand.'],[['Trace: s s s s','Tracing'],['Circle what starts with s: sun, cat, sock','sun, sock'],['Say a word that starts with s.','Any s word'],['Does "ball" start with s?','No'],['Does "star" start with s?','Yes']]],
[0,'General Knowledge','My five senses','Name the five senses and the body part for each.','Bell, flower, soft cloth, fruit slice',['Point to eyes, ears, nose, tongue and hands.','Ring the bell with eyes closed: which part helped?','Try smelling and touching. Check for food allergies before any tasting.','Children match each object to a sense.'],[['We see with our ...','eyes'],['We hear with our ...','ears'],['We smell with our ...','nose'],['We taste with our ...','tongue'],['We touch with our ...','hands / skin']]],
[1,'Maths','Adding up to 10','Add two small groups and write the number sentence.','Counters, paper',['Join two groups of counters and count all.','Draw the two groups.','Write the sum, for example 4 + 3 = 7.','Pairs make their own sums with counters.'],[['2 + 3 =','5'],['4 + 4 =','8'],['6 + 1 =','7'],['5 + 5 =','10'],['Ali has 3 mangoes and gets 2 more. How many now?','5']]],
[1,'English','Naming words','Identify words that name a person, place, animal or thing.','Objects from the classroom, four labelled boxes',['Ask children to name things they can see.','Sort picture cards into person, place, animal and thing.','Underline naming words in short sentences.','Each child says one sentence with a naming word.'],[['Find the naming word: The cat runs.','cat'],['Find the naming word: I eat an apple.','apple'],['Is "school" a person or a place?','place'],['Is "teacher" a person or a thing?','person'],['Is "jump" a naming word?','No']]],
[1,'General Knowledge','Living and non-living things','Tell living things from non-living things.','A plant, a stone, pictures',['Compare the plant and the stone.','List signs of life: grows, needs food and water, has young.','Sort pictures into two groups.','Take a short walk and name one of each.'],[['Is a tree living?','Yes'],['Is a chair living?','No'],['Is a bird living?','Yes'],['Name one thing a plant needs.','water / sunlight / air'],['Is a stone living?','No']]],
[2,'Maths','Place value: tens and ones','Show a two-digit number as tens and ones.','Bundles of ten sticks and loose sticks',['Bundle ten sticks to make one ten.','Build numbers with bundles and loose sticks.','Record in a tens and ones table.','One child says a number, the partner builds it.'],[['34 = __ tens and __ ones','3 tens, 4 ones'],['5 tens and 2 ones =','52'],['What is the value of 7 in 76?','70'],['Which is greater: 48 or 84?','84'],['40 + 9 =','49']]],
[2,'English','Action words','Recognise and use verbs.','Action cards',['Act out a card; the class guesses the word.','List the action words on the board.','Find the action word in sentences.','Children write two sentences of their own.'],[['Find the action word: Sara reads a book.','reads'],['Find the action word: The baby sleeps.','sleeps'],['Fill in: Birds ___ in the sky. (fly / eat)','fly'],['Fill in: We ___ water. (drink / run)','drink'],['Is "table" an action word?','No']]],
[2,'General Knowledge','Saving water','Say why water matters and give ways to save it.','A jug, a cup, a bucket',['List the ways we use water at home.','Show how much an open tap wastes by timing a cup filling.','Groups suggest ways to save water.','Each child chooses one promise for home.'],[['Name two uses of water.','drinking, washing, cooking, etc.'],['Should the tap stay open while brushing?','No'],['Is sea water good to drink?','No'],['Name one way to save water.','close the tap, use a bucket, etc.'],['Do plants need water?','Yes']]],
[3,'Maths','Multiplication as equal groups','Show multiplication with equal groups and arrays.','Counters',['Make 3 groups of 4 counters.','Write 4 + 4 + 4, then 3 × 4.','Arrange counters in rows and columns.','Children make and name their own arrays.'],[['3 × 4 =','12'],['5 × 2 =','10'],['Write 2 + 2 + 2 + 2 as a multiplication.','4 × 2'],['6 × 3 =','18'],['4 plates have 5 rotis each. How many rotis?','20']]],
[3,'English','Describing words','Use adjectives to describe nouns.','A bag with objects',['A child feels an object in the bag and describes it.','Collect the describing words.','Add describing words to plain sentences.','Pairs describe a picture in three sentences.'],[['Find the describing word: a red kite','red'],['Find the describing word: The tall man waved.','tall'],['Opposite of "hot"','cold'],['Fill in: The ___ elephant. (big / slowly)','big'],['Is "quickly" a naming word?','No']]],
[3,'General Knowledge','The water cycle','Describe evaporation, condensation and rain.','A clear bag with a little water, a sunny window',['Tape the bag to the window and predict.','Later, look for droplets and discuss.','Draw the cycle with arrows.','Children explain the drawing to a partner.'],[['Water turning into vapour is called ...','evaporation'],['Vapour turning into drops is called ...','condensation'],['Where does rain come from?','clouds'],['What gives the heat for the water cycle?','the Sun'],['Name one place water collects.','river, lake, sea']]],
];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (l) => l[rnd(0, l.length - 1)];
const shuffle = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const OPPOSITES = [['big','small'],['hot','cold'],['up','down'],['fast','slow'],['happy','sad'],['day','night'],['open','closed'],['full','empty'],['old','new'],['long','short'],['wet','dry'],['high','low'],['hard','soft'],['early','late'],['clean','dirty']];
const PLURALS = [['cat','cats'],['book','books'],['box','boxes'],['bus','buses'],['baby','babies'],['leaf','leaves'],['child','children'],['man','men'],['foot','feet'],['mouse','mice'],['city','cities'],['glass','glasses'],['knife','knives'],['tooth','teeth'],['boy','boys']];
const VOWEL_WORDS = ['cat','dog','sun','pen','cup','bed','pig','fox','hat','bus','net','lip','mug','van','jam'];
const ARTICLES = [['apple','an'],['ball','a'],['egg','an'],['orange','an'],['kite','a'],['umbrella','an'],['house','a'],['ant','an'],['school','a'],['ice cream','an'],['mango','a'],['owl','an'],['tree','a'],['inkpot','an'],['goat','a']];
/* each maker returns [question, answer]; max is the biggest number used */
const MAKERS = {
  add: ['Maths: Addition', (m) => { const a = rnd(1, m - 1), b = rnd(1, m - a); return [`${a} + ${b} =`, a + b]; }],
  sub: ['Maths: Subtraction', (m) => { const a = rnd(2, m), b = rnd(1, a - 1); return [`${a} − ${b} =`, a - b]; }],
  mul: ['Maths: Multiplication', () => { const a = rnd(2, 10), b = rnd(1, 10); return [`${a} × ${b} =`, a * b]; }],
  div: ['Maths: Division', () => { const b = rnd(2, 10), q = rnd(1, 10); return [`${b * q} ÷ ${b} =`, q]; }],
  next: ['Maths: Missing number', (m) => { const a = rnd(1, m - 3), gap = rnd(0, 3), s = [a, a + 1, a + 2, a + 3]; const ans = s[gap]; s[gap] = '___'; return [s.join(', '), ans]; }],
  cmp: ['Maths: Greater or smaller (< > =)', (m) => { const a = rnd(1, m), b = rnd(1, m); return [`${a} ___ ${b}`, a > b ? '>' : a < b ? '<' : '=']; }],
  opp: ['English: Opposites', null, () => shuffle(OPPOSITES).map(([w, o]) => [`Opposite of "${w}":`, o])],
  plural: ['English: Plurals', null, () => shuffle(PLURALS).map(([w, p]) => [`One ${w}, two ___`, p])],
  vowel: ['English: Missing vowel', null, () => shuffle(VOWEL_WORDS).map((w) => [`${w[0]} ___ ${w[2]}  (${{cat:'a pet that says meow',dog:'a pet that barks',sun:'it shines in the day',pen:'we write with it',cup:'we drink from it',bed:'we sleep on it',pig:'a farm animal that says oink',fox:'a wild animal with a bushy tail',hat:'we wear it on the head',bus:'it carries many people',net:'used to catch fish',lip:'part of the mouth',mug:'a big cup with a handle',van:'a small vehicle for goods',jam:'we spread it on bread'}[w]})`, w])],
  article: ['English: a or an', null, () => shuffle(ARTICLES).map(([w, a]) => [`___ ${w}`, a])],
};
function makeSheet(type, max, count) {
  const [, one, many] = MAKERS[type];
  if (many) return many().slice(0, count);
  const seen = new Map();
  for (let i = 0; i < 2000 && seen.size < count; i++) { const [q, a] = one(max); seen.set(q, a); }
  return [...seen];
}
function sheetHtml(title, rows) {
  return `<div class="card sheet-p"><div class="row wrap small" style="justify-content:space-between"><span>Name: ______________</span><span>Class: ______</span><span>Date: ______</span></div>
    <h2 class="center">${esc(title)}</h2>${rows.map(([q], i) => `<p style="margin:16px 0">${i + 1}. ${esc(q)}</p>`).join('')}<div class="small muted center">Tutobridge · tutobridge.com</div></div>
    <details class="q noprint"><summary>Answer key</summary>${rows.map(([, a], i) => `<p>${i + 1}. ${esc(a)}</p>`).join('')}</details>`;
}
const printBtn = '<button class="btn full noprint" id="print">🖨️ Print or save as PDF</button>';
const libBack = (to, label) => `<button class="back" data-a="go" data-v="${to}">← ${label}</button>`;

ROUTES.library = ([tab, id] = []) => {
  if (!['teacher', 'admin'].includes(S.profile.role)) return go('#/home');
  if (tab === 'pack' && PACKS[id]) {
    const [lv, subject, title, goal, materials, steps, sheet] = PACKS[id];
    view(`<div class="mid">${libBack('#/library', 'Library')}<div class="noprint"><div class="pills"><span class="pill">${PACK_LEVELS[lv]}</span><span class="pill">${subject}</span></div></div>
      <div class="card"><h2>Lesson plan: ${esc(title)}</h2><p><b>Goal:</b> ${esc(goal)}</p><p><b>You need:</b> ${esc(materials)}</p><ol style="line-height:1.7">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
      ${sheetHtml(title, sheet)}${printBtn}</div>`);
  } else if (tab === 'maker') {
    view(`<div class="mid">${libBack('#/library', 'Library')}<div class="noprint"><h1>Worksheet maker</h1><div class="card">
      <label class="f"><span>Type</span><select class="inp" id="mtype">${Object.entries(MAKERS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
      <div class="grid2"><label class="f"><span>Numbers up to (add, subtract, missing, compare)</span><select class="inp" id="mmax"><option>10</option><option>20</option><option>100</option><option>1000</option></select></label>
      <label class="f"><span>Questions</span><select class="inp" id="mcount"><option>10</option><option>15</option></select></label></div>
      <button class="btn full" id="make">Make a new worksheet</button></div></div><div id="out"></div></div>`);
    $('#make').onclick = () => {
      const type = $('#mtype').value;
      $('#out').innerHTML = sheetHtml(MAKERS[type][0].split(': ')[1], makeSheet(type, Number($('#mmax').value), Number($('#mcount').value))) + printBtn;
      $('#print').onclick = () => window.print();
    };
    return;
  } else {
    view(`<div class="mid"><h1>Learning library</h1><p class="muted">Free lesson plans and worksheets for teachers. New packs will be added.</p>
      <button class="mcard" data-a="go" data-v="#/library/maker"><span class="ic">🧮</span><span class="grow"><b>Worksheet maker</b><small>A fresh Maths or English sheet with answers, any time</small></span>›</button>
      ${PACK_LEVELS.map((l, lv) => `<h3>${l}</h3>${PACKS.map((p, i) => (p[0] === lv ? `<button class="mcard" data-a="go" data-v="#/library/pack/${i}"><span class="ic">${{ Maths: '➗', English: '🔤' }[p[1]] || '🌍'}</span><span class="grow"><b>${esc(p[2])}</b><small>${p[1]} · lesson plan and worksheet</small></span>›</button>` : '')).join('')}`).join('')}</div>`);
    return;
  }
  $('#print').onclick = () => window.print();
};
