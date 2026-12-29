/* Free teacher courses: list, lessons, quiz, certificate. */
const PASS_MARK = 4;
const readKey = (c) => `tb_course_${S.profile.id}_${c.id}`;
function readLessons(c) { try { return new Set(JSON.parse(localStorage.getItem(readKey(c)) || '[]')); } catch { return new Set(); } }
function markRead(c, i) { const s = readLessons(c); s.add(i); try { localStorage.setItem(readKey(c), JSON.stringify([...s])); } catch { /* storage blocked */ } }
function lessonHtml(text) {
  return text.split('\n\n').map((block) => {
    let out = '', list = [];
    const flush = () => { if (list.length) { out += `<ul>${list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`; list = []; } };
    block.split('\n').forEach((line) => {
      if (line.startsWith('- ')) return list.push(line.slice(2));
      flush();
      out += line.startsWith('## ') ? `<h3>${esc(line.slice(3))}</h3>` : `<p style="line-height:1.6">${esc(line)}</p>`;
    });
    flush();
    return out;
  }).join('');
}
async function myCompletions() {
  const { data, error } = await sb.from('course_completions').select('course_id,score,completed_at').eq('teacher_id', S.profile.id);
  if (error) throw error;
  return new Map((data || []).map((x) => [x.course_id, x]));
}

ROUTES.courses = async ([id, step] = []) => {
  if (!['teacher', 'admin'].includes(S.profile.role)) return go('#/home');
  const c = COURSES.find((x) => x.id === id);
  if (!c) {
    loading();
    const done = await myCompletions();
    return view(`<div class="mid"><h1>Free courses for teachers</h1><p class="muted">Short lessons, a quick quiz and a certificate from Tutobridge.</p>
      ${COURSES.map((x) => `<button class="mcard" data-a="go" data-v="#/courses/${x.id}"><span class="ic">${x.icon}</span><span class="grow"><b>${esc(x.title)}</b><small>${esc(x.blurb)}</small></span>
        <span class="pill ${done.has(x.id) ? 'ink' : ''}">${done.has(x.id) ? '✓ Completed' : `${readLessons(x).size}/${x.lessons.length} lessons`}</span></button>`).join('')}</div>`);
  }
  const back = (to, label) => `<button class="back" data-a="go" data-v="${to}">← ${label}</button>`;
  const home = `#/courses/${c.id}`;
  if (step === 'quiz') return renderQuiz(c, back(home, c.title));
  if (step === 'certificate') {
    loading();
    const d = (await myCompletions()).get(c.id);
    if (!d) return go(home);
    view(`<div class="mid">${back(home, c.title)}<div class="card star center" style="padding:44px 20px">
      <div class="pill ink">Tutobridge</div><h1>Certificate of Completion</h1><p class="muted">This is to certify that</p>
      <h2>${esc(S.profile.full_name)}</h2><p class="muted">has completed the free course</p><h2>${esc(c.title)}</h2>
      <p class="muted">${esc(new Date(d.completed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))} · Quiz score ${d.score}/${c.quiz.length}</p></div>
      <button class="btn full" id="print">🖨️ Print or save as PDF</button></div>`);
    $('#print').onclick = () => window.print();
    return;
  }
  const i = Number(step) - 1;
  if (c.lessons[i]) {
    markRead(c, i);
    return view(`<div class="mid">${back(home, c.title)}<div class="small muted">Lesson ${i + 1} of ${c.lessons.length}</div><h1>${esc(c.lessons[i][0])}</h1>
      <div class="card">${lessonHtml(c.lessons[i][1])}</div>
      <button class="btn full" data-a="go" data-v="${home}/${i + 1 < c.lessons.length ? i + 2 : 'quiz'}">${i + 1 < c.lessons.length ? 'Next lesson →' : 'Take the quiz →'}</button></div>`);
  }
  loading();
  const done = (await myCompletions()).has(c.id), read = readLessons(c);
  view(`<div class="mid">${back('#/courses', 'All courses')}<h1>${c.icon} ${esc(c.title)}</h1><p class="muted">${esc(c.blurb)}</p>
    ${c.lessons.map((l, n) => `<button class="mcard" data-a="go" data-v="${home}/${n + 1}"><span class="ic">${read.has(n) ? '✓' : n + 1}</span><span class="grow"><b>${esc(l[0])}</b></span>›</button>`).join('')}
    <button class="btn full" data-a="go" data-v="${home}/${done ? 'certificate' : 'quiz'}">${done ? '🎓 View my certificate' : 'Take the quiz'}</button></div>`);
};

function renderQuiz(c, back) {
  const qs = c.quiz.map(([q, opts]) => ({ q, opts: opts.map((t, n) => ({ t, ok: n === 0 })).sort(() => Math.random() - 0.5) }));
  const a = view(`<div class="mid">${back}<h1>Quiz</h1><p class="muted">Get ${PASS_MARK} of ${qs.length} right to earn your certificate. You can try again.</p>
    <form id="quiz">${qs.map((x, i) => `<div class="card"><b>${i + 1}. ${esc(x.q)}</b>${x.opts.map((o, j) => `<label class="check"><input type="radio" name="q${i}" value="${j}" required>${esc(o.t)}</label>`).join('')}</div>`).join('')}
    <button class="btn full">Check my answers</button></form></div>`);
  $('#quiz', a).onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const score = qs.filter((x, i) => x.opts[Number(f.get('q' + i))].ok).length;
    if (score < PASS_MARK) return toast(`You scored ${score} of ${qs.length}. Read the lessons again and retry.`, true);
    const { error } = await sb.from('course_completions').upsert({ teacher_id: S.profile.id, course_id: c.id, score }, { onConflict: 'teacher_id,course_id' });
    if (error) return toast(errText(error), true);
    toast('Well done! Your certificate is ready.');
    go(`#/courses/${c.id}/certificate`);
  };
}
