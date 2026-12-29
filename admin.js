'use strict';
const allSubs = g => g === BAC ? ['عربي', 'إنجليزي', 'تاريخ', ...Object.values(TRACKS_BAC).flat()] : BASE_SUBJECTS[g];

/* لوحة تحكم مقسمة */
let admTab = 'students', draft = [];
const val = id => $('#' + id).value.trim();
const picker = (g, sub) => `<select id="${g}" class="inp" onchange="fillSubs('${g}','${sub}')">${GRADES.filter(x => x !== 'الصف الثاني الثانوي').map(x => `<option>${x}</option>`).join('')}</select><select id="${sub}" class="inp"></select>`;
window.fillSubs = (g = 'fGrade', sub = 'fSub') => { $('#' + sub).innerHTML = allSubs($('#' + g).value).map(x => `<option>${x}</option>`).join(''); };
const items = key => LSg(key, []).map(x => `<div class="card p-3 flex justify-between gap-2 text-xs"><span><b>${esc(x.title)}</b><br>${esc(x.grade)} — ${esc(x.subject)}</span><button class="btn-ghost" onclick="deleteItem('${key}',${x.id})">مسح</button></div>`).join('');
const publishBtn = '<button class="btn w-full" onclick="publishContent()">📤 تنزيل content.json للنشر للطلبة</button>';

const baseAdmin = renderAdmin;
renderAdmin = v => {
  const tabs = `<div class="flex flex-wrap gap-2">${[['students', '👨‍🎓 الطلاب'], ['exams', '📝 إضافة امتحان'], ['files', '📁 إضافة ملفات'], ['other', '⚙️ أخرى']].map(([k, t]) => `<button class="${admTab === k ? 'btn' : 'btn-ghost'}" onclick="admTab='${k}';renderAdmin($('#view'))">${t}</button>`).join('')}<button class="btn-ghost" onclick="logout()">خروج</button></div>`;
  if (admTab === 'other') {
    baseAdmin(v);
    $('#eBulk').closest('.card').remove();
    v.insertAdjacentHTML('afterbegin', tabs);
    return;
  }
  if (admTab === 'students') {
    const users = LSg('sc_users', []);
    v.innerHTML = tabs + `<h3 class="font-bold">الطلاب المشتركين (${users.length})</h3>` + users.map(u => `<div class="card p-4 text-xs space-y-1"><div class="font-extrabold text-sm">${esc(u.name)}</div><div>رقم الطالب: <span dir="ltr">${esc(u.phone || '—')}</span></div><div>رقم ولي الأمر: <span dir="ltr">${esc(u.parentPhone || '—')}</span></div><div>الصف: ${esc(u.grade)} ${esc(u.track || '')}</div><details><summary>الامتحانات (${(u.results || []).length})</summary>${(u.results || []).map(r => `<div class="flex justify-between border-b py-1"><span>${esc(r.examTitle)} — ${esc(r.date)}</span><b>${r.score}%</b></div>`).join('') || '<p>لسه ممتحنش.</p>'}</details></div>`).join('');
    return;
  }
  if (admTab === 'exams') {
    v.innerHTML = tabs + `<div class="card p-4 space-y-2"><h3 class="font-bold">١. بيانات الامتحان</h3><input id="xTitle" class="inp" placeholder="اسم الامتحان" />${picker('xGrade', 'xSub')}<input id="xMin" type="number" min="1" class="inp" placeholder="الوقت بالدقائق" /></div>
    <div class="card p-4 space-y-2"><h3 class="font-bold">٢. الأسئلة</h3><input id="qText" class="inp" placeholder="السؤال" />${[0, 1, 2, 3].map(i => `<label class="flex items-center gap-2"><input type="radio" name="right" value="${i}" ${i ? '' : 'checked'} /><input id="qo${i}" class="inp" placeholder="اختيار ${i + 1}${i > 1 ? ' (اختياري)' : ''}" /></label>`).join('')}<p class="text-xs">علّم على الإجابة الصح.</p><button class="btn-ghost w-full" onclick="addQuestion()">➕ إضافة السؤال</button><div id="draftList"></div></div>
    <button class="btn w-full" onclick="saveExam()">✅ ٣. حفظ الامتحان</button>${items('sc_exams')}${publishBtn}`;
    fillSubs('xGrade', 'xSub');
    showDraft();
    return;
  }
  v.innerHTML = tabs + `<div class="card p-4 space-y-2"><h3 class="font-bold">إضافة ملف أو فيديو</h3><select id="fType" class="inp"><option value="PDF">ملف</option><option value="video">فيديو</option></select><input id="fTitle" class="inp" placeholder="العنوان" />${picker('fGrade', 'fSub')}<input id="fUrl" class="inp" dir="ltr" placeholder="https:// رابط الملف أو الفيديو" /><button class="btn w-full" onclick="addLink()">إضافة</button></div>${items('sc_files')}${publishBtn}`;
  fillSubs();
};
window.showDraft = () => { $('#draftList').innerHTML = draft.map((q, i) => `<div class="flex justify-between text-xs border-b py-1"><span>${i + 1}. ${esc(q.q)} (✔ ${esc(q.o[q.a])})</span><button class="btn-ghost" onclick="draft.splice(${i},1);showDraft()">مسح</button></div>`).join(''); };
window.addQuestion = () => {
  const q = val('qText'), all = [0, 1, 2, 3].map(i => val('qo' + i));
  const right = all[Number($('input[name="right"]:checked').value)];
  const o = all.filter(Boolean);
  if (!q || o.length < 2 || !right) return toast('اكتب السؤال واختيارين على الأقل وعلّم على الصح');
  draft.push({ type: 'mcq', points: 1, q, o, a: o.indexOf(right) });
  ['qText', 'qo0', 'qo1', 'qo2', 'qo3'].forEach(id => $('#' + id).value = '');
  showDraft();
};
window.saveExam = () => {
  if (!val('xTitle') || !draft.length) return toast('اكتب اسم الامتحان وضيف سؤال على الأقل');
  LSs('sc_exams', [{ id: Date.now(), title: val('xTitle'), grade: val('xGrade'), subject: val('xSub'), minutes: Number(val('xMin')) || 15, shuffleQ: true, questions: draft }, ...LSg('sc_exams', [])]);
  draft = [];
  toast('تم حفظ الامتحان');
  renderAdmin($('#view'));
};
window.deleteItem = (key, id) => {
  if (!confirm('متأكد من المسح؟')) return;
  LSs(key, LSg(key, []).filter(x => x.id !== id));
  renderAdmin($('#view'));
};
window.addLink = () => {
  if (!/^https?:\/\//.test($('#fUrl').value.trim())) return toast('الصق رابط يبدأ بـ https://');
  addFile();
};
window.publishContent = () => {
  const data = { v: Date.now(), files: LSg('sc_files', []), exams: LSg('sc_exams', []) };
  LSs('sc_content_v', data.v);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  a.download = 'content.json';
  a.click();
};

/* تبويب الفيديوهات للطالب */
document.querySelector('#nav [data-tab="slides"]').insertAdjacentHTML('afterend', '<button data-tab="videos" onclick="openTab(\'videos\')"><i class="fa-solid fa-circle-play"></i>الفيديوهات</button>');
const baseTab = openTab;
openTab = tab => {
  baseTab(tab);
  if (tab !== 'videos') return;
  const list = LSg('sc_files', []).filter(f => f.type === 'video' && f.url && f.grade === U.grade && mySubjects().includes(f.subject));
  $('#view').innerHTML = '<h2 class="text-lg font-extrabold">فيديوهات المراجعة</h2>' + (list.map(f => `<a class="card p-4 flex items-center gap-3" target="_blank" rel="noopener" href="${esc(f.url)}"><i class="fa-solid fa-circle-play text-2xl" style="color:var(--primary)"></i><span><b>${esc(f.title)}</b><br><small>${esc(f.subject)}</small></span></a>`).join('') || '<div class="card p-4 text-xs">لا توجد فيديوهات لصفك لسه.</div>');
};

/* تحميل المحتوى المنشور لكل الطلبة */
fetch('content.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => {
  if (!d || d.v <= LSg('sc_content_v', 0)) return;
  LSs('sc_files', d.files);
  LSs('sc_exams', d.exams);
  LSs('sc_content_v', d.v);
  if (U && !activeExam) openTab(currentTab);
}).catch(() => {});

if (U && U.role === 'admin') openTab('admin');
