'use strict';
const oldRenderExam = renderActiveExam;
renderActiveExam = () => {
  oldRenderExam();
  const b = document.querySelector('#view button[onclick="submitExam(false)"]');
  if (b) { b.textContent = 'خلصت'; b.setAttribute('onclick', 'askFinish()'); }
};
window.askFinish = () => {
  if (document.getElementById('finishBox')) return;
  document.getElementById('view').insertAdjacentHTML('beforeend', `
    <div id="finishBox" style="position:fixed;inset:0;margin:0;z-index:90;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:20px">
      <div class="card p-5 text-center space-y-3" style="width:100%;max-width:340px">
        <p class="font-extrabold">متأكد إنك خلصت؟</p>
        <div class="flex gap-2 justify-center">
          <button class="btn" onclick="submitExam(false)">اه</button>
          <button class="btn-ghost" onclick="document.getElementById('finishBox').remove()">لأ</button>
        </div>
      </div>
    </div>`);
};
