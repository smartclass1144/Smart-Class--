'use strict';
const allSubs = g => g === BAC ? ['عربي', 'إنجليزي', 'تاريخ', ...Object.values(TRACKS_BAC).flat()] : BASE_SUBJECTS[g];
window.fillSubs = () => { $('#fSub').innerHTML = allSubs($('#fGrade').value).map(s => `<option>${s}</option>`).join(''); };

/* خانة الملفات والفيديوهات في لوحة التحكم */
const baseAdmin = renderAdmin;
renderAdmin = v => {
  baseAdmin(v);
  v.firstElementChild.insertAdjacentHTML('afterend', `
  <div class="card p-4 space-y-2">
    <h3 class="font-bold">إضافة ملف أو فيديو</h3>
    <select id="fType" class="inp"><option value="PDF">ملف</option><option value="video">فيديو</option></select>
    <input id="fTitle" class="inp" placeholder="العنوان" />
    <select id="fGrade" class="inp" onchange="fillSubs()">${GRADES.filter(g => g !== 'الصف الثاني الثانوي').map(g => `<option>${g}</option>`).join('')}</select>
    <select id="fSub" class="inp"></select>
    <input id="fUrl" class="inp" dir="ltr" placeholder="https:// رابط الملف (Drive) أو الفيديو" />
    <button class="btn w-full" onclick="addLink()">إضافة</button>
    ${LSg('sc_files', []).map(f => `<div class="flex justify-between gap-2 text-xs border-b py-1"><span>${esc(f.title)} — ${esc(f.grade)} — ${esc(f.subject)}</span><button class="btn-ghost" onclick="deleteFile(${f.id})">مسح</button></div>`).join('')}
    <button class="btn w-full" onclick="publishContent()">📤 تنزيل content.json للنشر للطلبة</button>
  </div>`);
  fillSubs();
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
