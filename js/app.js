/* Приложение: страницы и маршруты (hash-роутер). */
(function(){
const C=window.COURSE, app=document.getElementById('app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const go=h=>{location.hash=h};
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const fmtDate=iso=>iso?new Date(iso).toLocaleDateString('ru-RU'):'—';
const me=()=>Store.me();
const gate=(why)=>`<div class="card gate"><h2>Нужна регистрация</h2><p>${why}</p><p><a class="btn" href="#/register">Зарегистрироваться</a> <a class="btn ghost" href="#/login">Войти</a></p><p class="muted small">Это бесплатно. Результаты и очки сохраняются в вашем профиле.</p></div>`;
const bar=(pct,cls='')=>`<div class="progress ${cls}"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></div>`;
const lessonsDone=u=>Object.keys(u.lessons).filter(k=>u.lessons[k].done).length;
const trialDone=u=>Object.keys(u.trial).length;

/* ---------- Шапка и меню ---------- */
function chrome(){
  const u=me(); const l=u?Store.level(u.xp):null;
  const r=(location.hash||'#/').split('/')[1]||'';
  const act=k=>r===k?' class="on"':'';
  document.getElementById('top').innerHTML=`
    <a class="logo" href="#/"><span class="logo-mark">📖</span><span><b>Читай быстрее</b><small>Клуб РЕЛЕ</small></span></a>
    <nav class="nav">
      <a href="#/"${act('')}>Главная</a><a href="#/catalog"${act('catalog')}>Курсы</a><a href="#/train"${act('train')}>Тренажёры</a>
      ${u?`<a href="#/me"${act('me')}>Профиль</a>`:`<a href="#/login"${act('login')}>Войти</a>`}
    </nav>
    ${u?`<a class="chip-xp" href="#/me" title="Ваш уровень">⚡ ${u.xp} · ур. ${l.n}</a>`:`<a class="btn small" href="#/register">Регистрация</a>`}`;
  document.getElementById('tabs').innerHTML=`
    <a href="#/"${act('')}><i>🏠</i>Главная</a><a href="#/catalog"${act('catalog')}><i>📚</i>Курсы</a>
    <a href="#/train"${act('train')}><i>🎮</i>Игры</a><a href="#${u?'/me':'/login'}"${act(u?'me':'login')}><i>👤</i>${u?'Профиль':'Вход'}</a>`;
}

/* ---------- Главная ---------- */
function home(){
  const u=me();
  app.innerHTML=`
  <section class="hero">
    <p class="eyebrow">Клуб РЕЛЕ · курс по скорочтению и тренировке мышления</p>
    <h1>Читайте быстрее — и понимайте больше</h1>
    <p class="lead">Тренируйтесь в игровой форме: тесты скорости, пробный урок, тренажёры и платный курс из 7 видеоуроков. Вы всегда видите свой прогресс.</p>
    <p class="cta"><a class="btn big" href="${u?'#/test/1':'#/register'}">${u?'Пройти тест скорости':'Начать бесплатно'}</a> <a class="btn ghost big" href="#/course">Что в курсе</a></p>
  </section>
  <section class="grid3">
    <div class="card"><div class="ico">1</div><h3>Узнайте свою скорость</h3><p>Прочитайте текст, ответьте на 10 вопросов. Платформа покажет слова в минуту и процент усвоения.</p></div>
    <div class="card"><div class="ico">2</div><h3>Пройдите пробный урок</h3><p>8 коротких шагов: видео, таблицы Шульте, тест Струпа и повторный замер. Бесплатно.</p></div>
    <div class="card"><div class="ico">3</div><h3>Учитесь по курсу</h3><p>7 видеоуроков, задания и файлы, очки, уровни и бейджи. Вы видите, сколько пройдено.</p></div>
  </section>
  <section class="two">
    <div><h2>Что будет дальше: курс «${C.title}»</h2><p>${C.lead}</p>
      <ul class="ticks">${C.lessons.slice(1).map(l=>`<li><b>${esc(l.title.replace(/^Урок \d\. /,''))}</b><span>${esc(l.short)}</span></li>`).join('')}</ul>
      <p><a class="btn" href="#/course">Подробнее о курсе</a></p></div>
    <div class="card price-card"><p class="eyebrow">Платный курс</p><h3>${C.title}</h3><div class="price">${money(C.price)}</div>
      <p class="muted">7 уроков, файлы, закрытый чат, очки и уровни</p><a class="btn" href="#/course">Смотреть программу</a></div>
  </section>
  <section><h2>Тренажёры</h2><div class="grid4">${Object.entries(C.games).map(([k,g])=>`<a class="card game-card" href="#/train/${k}"><div class="ico big">${g[0]}</div><h3>${g[1]}</h3><p>${g[2]}</p></a>`).join('')}</div></section>`;
}

/* ---------- Описание курса ---------- */
function course(){
  const u=me();
  app.innerHTML=`
  <section class="hero small"><p class="eyebrow">${C.brand}</p><h1>${C.title}</h1><p class="lead">${C.lead}</p>
    <p class="cta"><a class="btn big" href="#/buy">Получить курс · ${money(C.price)}</a> <a class="btn ghost big" href="#/trial">Сначала пробный урок</a></p></section>
  <section><h2>Что входит</h2><div class="grid3">${C.gets.map(g=>`<div class="card"><div class="ico big">${g[0]}</div><h3>${g[1]}</h3><p>${g[2]}</p></div>`).join('')}</div></section>
  <section><h2>Программа: что вас ждёт</h2><div class="lessons">${C.lessons.map(l=>`
    <details class="card lesson-d"><summary><span class="num">${l.n||'★'}</span><span><b>${esc(l.title)}</b><small>${esc(l.short)}</small></span><span class="lock">🔒</span></summary>
      <p>${esc(l.text)}</p>
      ${l.tasks.length?`<p class="small"><b>Задание:</b> ${l.tasks.map(esc).join('; ')}</p>`:''}
      ${l.files.length?`<p class="small"><b>Материалы:</b> ${l.files.map(esc).join('; ')}</p>`:''}</details>`).join('')}</div></section>
  <section class="card"><h2>Как это работает</h2><ol class="steps">
    <li><b>Регистрация</b> бесплатная. Тесты, пробный урок и тренажёры доступны сразу.</li>
    <li><b>Платный курс</b> открывается после оплаты. Уроки идут по порядку, прогресс виден в профиле.</li>
    <li><b>Очки и уровни.</b> За каждый урок, тест и тренировку начисляются очки. Чем регулярнее занятия, тем длиннее серия.</li></ol>
    <p class="muted small">Результаты тестов показывают вашу динамику внутри курса и не являются медицинской или психологической диагностикой.</p>
    <p><a class="btn big" href="#/buy">Получить курс · ${money(C.price)}</a></p></section>`;
}

/* ---------- Каталог ---------- */
function catalog(){
  const u=me(); const done=u?lessonsDone(u):0;
  app.innerHTML=`<h1>Курсы</h1>
  <h2 class="sec">Бесплатно</h2>
  <div class="grid3">
    <a class="card course-card" href="#/test/1"><span class="tag free">Бесплатно</span><h3>Тесты скорости чтения</h3><p>Два текста по 10 вопросов. Скорость, усвоение, график динамики.</p>${u?`<p class="small">${[1,2].filter(i=>u.tests[i]).length} из 2 пройдено</p>${bar([1,2].filter(i=>u.tests[i]).length*50)}`:'<p class="small muted">Нужна регистрация</p>'}</a>
    <a class="card course-card" href="#/trial"><span class="tag free">Бесплатно</span><h3>Пробный урок</h3><p>8 шагов: видео, таблицы Шульте, тест Струпа, повторный замер.</p>${u?`<p class="small">${trialDone(u)} из 8 шагов</p>${bar(trialDone(u)/8*100)}`:'<p class="small muted">Нужна регистрация</p>'}</a>
    <a class="card course-card" href="#/train"><span class="tag free">Бесплатно</span><h3>Тренажёры</h3><p>Шульте, Струп, Ханойская башня, скоростное чтение. Очки за каждую тренировку.</p></a>
  </div>
  <h2 class="sec">Платный курс</h2>
  <div class="card paid-card"><div class="paid-main"><span class="tag paid">${money(C.price)}</span><h3>${C.title}</h3><p>${C.lead}</p>
    ${u&&u.access?`<p><b>Пройдено ${done} из 7 уроков</b></p>${bar(done/7*100,'ok')}<p><a class="btn" href="#/learn">Продолжить обучение</a></p>`:`<p><a class="btn" href="#/course">Описание и программа</a> <a class="btn ghost" href="#/buy">Купить</a></p>`}</div>
    <ol class="mini-lessons">${C.lessons.slice(1).map(l=>{const st=u&&u.lessons[l.n]&&u.lessons[l.n].done;return `<li class="${st?'done':''}"><span>${st?'✓':(u&&u.access?'':'🔒')}</span>${esc(l.title.replace(/^Урок \d\. /,''))}</li>`}).join('')}</ol></div>`;
}

/* ---------- Регистрация / вход ---------- */
function authPage(mode){
  const reg=mode==='register';
  app.innerHTML=`<div class="auth card"><h1>${reg?'Регистрация':'Вход'}</h1>
    <form id="f">${reg?'<label>Как вас зовут<input name="name" autocomplete="name" required></label>':''}
      <label>Почта<input name="email" type="email" autocomplete="email" required></label>
      <label>Пароль${reg?' (от 6 символов)':''}<input name="pwd" type="password" autocomplete="${reg?'new-password':'current-password'}" required></label>
      <p class="err" id="err"></p><button class="btn big" type="submit">${reg?'Зарегистрироваться':'Войти'}</button></form>
    <p class="muted">${reg?'Уже есть аккаунт? <a href="#/login">Войти</a>':'Нет аккаунта? <a href="#/register">Зарегистрироваться</a>'}</p>
    <p class="muted small">Пробная версия: данные хранятся только в этом браузере. На рабочей платформе аккаунт будет общим для всех устройств.</p></div>`;
  document.getElementById('f').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);
    try{reg?await Store.register(f.get('name'),f.get('email'),f.get('pwd')):await Store.login(f.get('email'),f.get('pwd'));go('#/me');}
    catch(x){document.getElementById('err').textContent=x.message}});
}

/* ---------- Тесты скорости ---------- */
function testPage(id){
  const u=me(); if(!u){app.innerHTML=gate('Чтобы пройти тест и сохранить результат, нужен аккаунт.');return}
  const T=window.TESTS.find(t=>t.id===id), prev=u.tests[id];
  const intro=()=>{app.innerHTML=`<a class="back" href="#/catalog">← Курсы</a><h1>${T.title}</h1>
    <div class="card"><p>Вы прочитаете текст про себя в обычном темпе, затем ответите на 10 вопросов. Не подглядывайте в текст: цель — честно измерить скорость и понимание.</p>
    <p class="muted">Объём текста: около ${T.bot_words} слов. Таймер включится, когда вы нажмёте «Начать», и остановится по кнопке «Готово».</p>
    ${prev?`<p>Прошлый результат: <b>${prev.wpm} слов/мин</b>, усвоение ${prev.comp}% (${fmtDate(prev.date)})</p>`:''}
    <button class="btn big" id="go">Начать чтение</button></div>`;document.getElementById('go').onclick=read};
  const read=()=>{const t0=performance.now();app.innerHTML=`<h1>${T.title}</h1><div class="card read"><div class="timer" id="tm">0:00</div>
    <div class="text">${T.text.split(/\n+/).filter(p=>p.trim()).map(p=>`<p>${esc(p)}</p>`).join('')}</div>
    <button class="btn big" id="done">⏰ Готово!</button></div>`;
    const iv=setInterval(()=>{const s=Math.floor((performance.now()-t0)/1000);const e=document.getElementById('tm');if(e)e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},500);
    document.getElementById('done').onclick=()=>{clearInterval(iv);quiz((performance.now()-t0)/1000)}};
  const quiz=sec=>{let i=0,right=0;const answers=[];
    const show=()=>{const q=T.questions[i];app.innerHTML=`<h1>${T.title}</h1><div class="card"><p class="muted">Вопрос ${i+1} из ${T.questions.length}</p>${bar(i/T.questions.length*100)}
      <h2 class="q">${esc(q.q)}</h2><div class="answers">${q.options.map((o,k)=>`<button class="ans" data-k="${k}">${esc(o)}</button>`).join('')}</div></div>`;
      app.querySelectorAll('.ans').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;answers.push(k);if(k===q.correct)right++;i++;i<T.questions.length?show():finish()})};
    const finish=()=>{const wpm=Math.round(T.bot_words/sec*60/10)*10,comp=right*10;
      if(wpm>1500){app.innerHTML=`<h1>Результат не засчитан</h1><div class="card"><p>Вы нажали «Готово» слишком быстро: за ${Math.max(1,Math.round(sec))} с текст из ${T.bot_words} слов невозможно прочитать с пониманием. Чтобы замер был честным, прочитайте текст целиком и нажмите «Готово» после этого.</p><p><button class="btn big" id="retry">Попробовать ещё раз</button></p></div>`;document.getElementById('retry').onclick=intro;return}
      const first=!u.tests[id];
      Store.update(x=>{x.tests[id]={wpm,comp,sec:Math.round(sec),date:new Date().toISOString()};x.testHistory.push({id,wpm,comp,date:new Date().toISOString()})});
      Store.award('test'+id,first?50:10,'Тест скорости чтения '+id,1);
      {const ti=C.trial.findIndex(s=>s.kind==='test'&&s.test===id);if(ti>=0&&!me().trial[ti]){Store.update(x=>{x.trial[ti]=true});Store.award('trial'+ti,20,'Пробный урок: '+C.trial[ti].t,1)}}
      const t1=me().tests[1];
      const eff=Math.round(wpm*comp/100);
      app.innerHTML=`<h1>Результат</h1><div class="card result-big"><div class="kpis"><div><b>${wpm}</b><span>слов в минуту</span></div><div><b>${comp}%</b><span>усвоение текста</span></div><div><b>${eff}</b><span>эффективная скорость</span></div></div>
        <p class="muted small">Эффективная скорость = скорость × усвоение. Быстро, но без понимания, не считается.</p>
        ${id===2&&t1?`<h3>До и после</h3><p>Тест 1: <b>${t1.wpm}</b> слов/мин, усвоение ${t1.comp}% → тест 2: <b>${wpm}</b> слов/мин, усвоение ${comp}%.</p>${wpm>t1.wpm?'<p class="good">Скорость выросла. Так и работает регулярная тренировка. 👏</p>':'<p>Скорость пока не выросла, и это нормально для одного занятия. Продолжайте тренировки и повторите тест через неделю.</p>'}`:''}
        ${comp<60?'<p>Усвоение пока невысокое: попробуйте читать чуть медленнее и увереннее удерживать смысл.</p>':comp>=80?'<p class="good">Отличное усвоение. Теперь можно постепенно наращивать скорость.</p>':''}
        <details><summary>Разбор ответов</summary><ol>${T.questions.map((q,k)=>`<li class="${answers[k]===q.correct?'good':'bad'}">${esc(q.q)}<br><small>Ваш ответ: ${esc(q.options[answers[k]])}${answers[k]===q.correct?'':'. Верно: '+esc(q.options[q.correct])}</small></li>`).join('')}</ol></details>
        <p class="xp-gain">+${first?50:10} очков ⚡</p>
        <p><a class="btn" href="#/${id===1?'trial':'me'}">${id===1?'Перейти к пробному уроку':'В профиль'}</a> <a class="btn ghost" href="#/test/${id}">Пройти ещё раз</a></p></div>`};
    show()};
  intro();
}

/* ---------- Пробный урок ---------- */
function trial(){
  const u=me(); if(!u){app.innerHTML=gate('Пробный урок бесплатный. Зарегистрируйтесь, чтобы сохранялся прогресс.');return}
  const steps=C.trial; const n=trialDone(u);
  const cur=steps.findIndex((_,i)=>!u.trial[i]);
  app.innerHTML=`<a class="back" href="#/catalog">← Курсы</a><h1>Пробный урок</h1><p class="lead">8 коротких шагов. Рекомендуем сначала пройти <a href="#/test/1">тест скорости 1</a>, чтобы потом сравнить результат.</p>
    ${bar(n/8*100,'ok')}<p class="muted">Пройдено ${n} из 8${n===8?'. 🎓 Пробный урок завершён!':''}</p>
    <div class="steps-list">${steps.map((s,i)=>{const d=!!u.trial[i],open=i===cur;return `<details class="card step ${d?'done':''}" ${open?'open':''}><summary><span class="num">${d?'✓':i+1}</span><b>${s.t}</b></summary>
      <p>${s.text}</p>
      ${s.kind==='video'?`<video controls playsinline preload="metadata" src="${s.src}"></video>${s.src2?`<video controls playsinline preload="metadata" src="${s.src2}"></video>`:''}`:''}
      ${s.kind==='img'?`<img class="shot" src="${s.src}" alt="${s.t}">`:''}
      ${s.kind==='test'?`<p><a class="btn" href="#/test/${s.test}">${u.tests[s.test]?'Пройти ещё раз':'Пройти тест'}</a></p>`:''}
      ${s.game?`<p><a class="btn ghost" href="#/train/${s.game}">Потренироваться в тренажёре</a></p>`:''}
      ${s.kind!=='test'?`<p><button class="btn ${d?'ghost':''}" data-s="${i}" ${d?'disabled':''}>${d?'Пройдено':'Далее ›'}</button></p>`:(u.trial[i]?'<p class="good">Шаг пройден</p>':'')}</details>`}).join('')}</div>
    ${n===8?`<div class="card"><h2>Что дальше</h2><p>Вы прошли пробный урок. В курсе «${C.title}» 7 уроков, файлы и закрытый чат.</p><a class="btn big" href="#/course">Посмотреть программу курса</a></div>`:''}`;
  app.querySelectorAll('button[data-s]').forEach(b=>b.onclick=()=>{const i=+b.dataset.s;Store.update(x=>{x.trial[i]=true});Store.award('trial'+i,20,'Пробный урок: '+steps[i].t,1);Store.checkBadges();trial()});
}

/* ---------- Тренажёры ---------- */
function train(game){
  const u=me();
  if(!game){app.innerHTML=`<h1>Тренажёры</h1><p class="lead">Короткие игры на внимание, скорость и память. За каждую тренировку — очки (до трёх подходов в день на каждый тренажёр).</p>
    <div class="grid4">${Object.entries(C.games).map(([k,g])=>{const r=u&&u.records[k];return `<a class="card game-card" href="#/train/${k}"><div class="ico big">${g[0]}</div><h3>${g[1]}</h3><p>${g[2]}</p>${r?'<p class="small good">Уже пробовали ✓</p>':''}</a>`}).join('')}</div>
    ${u?dailyQuest(u):''}`;bindQuest();return}
  if(!u){app.innerHTML=gate('Тренажёры бесплатные. Зарегистрируйтесь, чтобы сохранять рекорды и получать очки.');return}
  const g=C.games[game]; app.innerHTML=`<a class="back" href="#/train">← Все тренажёры</a><h1>${g[0]} ${g[1]}</h1><div class="card game-area" id="ga"></div>`;
  window.Games[game](document.getElementById('ga'));
}
function dailyQuest(u){const q=Store.quest(u);const all=q.items.every(i=>i.done);
  return `<div class="card quest"><h2>🎯 Задание дня</h2><p>Пройдите три тренажёра и получите бонус <b>+30 очков</b>.</p><ul class="q-list">${q.items.map(i=>`<li class="${i.done?'done':''}"><a href="#/train/${i.game}">${C.games[i.game][0]} ${C.games[i.game][1]}</a>${i.done?' ✓':''}</li>`).join('')}</ul>
  ${q.claimed?'<p class="good">Бонус получен. Приходите завтра за новым заданием.</p>':`<button class="btn" id="claim" ${all?'':'disabled'}>${all?'Забрать +30':'Выполните все три'}</button>`}</div>`}
function bindQuest(){const b=document.getElementById('claim');if(b)b.onclick=()=>{if(Store.claimQuest())route()}}

/* ---------- Покупка (демо) ---------- */
function buy(){
  const u=me();
  app.innerHTML=`<a class="back" href="#/course">← О курсе</a><h1>Курс «${C.title}»</h1>
  <div class="two"><div class="card"><h3>Что вы получите</h3><ul class="ticks plain">${C.gets.map(g=>`<li>${g[0]} <b>${g[1]}</b></li>`).join('')}</ul></div>
  <div class="card price-card"><div class="price">${money(C.price)}</div><p class="muted">Оплата на Клуб РЕЛЕ</p>
    ${!u?`<p>Чтобы купить, сначала зарегистрируйтесь.</p><a class="btn big" href="#/register">Регистрация</a>`
     :u.access?`<p class="good">Курс уже открыт.</p><a class="btn big" href="#/learn">К урокам</a>`
     :`<div class="demo-note"><b>Пробная версия.</b> Приём платежей подключим на рабочей платформе. Чтобы посмотреть, как выглядит платный курс изнутри, откройте демо-доступ.</div>
       <button class="btn big" id="demo">Открыть демо-доступ</button>`}</div></div>`;
  const b=document.getElementById('demo');if(b)b.onclick=()=>{Store.update(x=>{x.access=true;x.paid={demo:true,date:new Date().toISOString(),amount:C.price}});Store.award('access',20,'Открыт курс',1);go('#/learn')};
}

/* ---------- Платный курс: карта уровней ---------- */
function learn(){
  const u=me(); if(!u){app.innerHTML=gate('Войдите, чтобы увидеть курс.');return}
  if(!u.access){app.innerHTML=`<h1>${C.title}</h1><div class="card gate"><h2>🔒 Курс закрыт</h2><p>Этот курс платный. Программу можно посмотреть без оплаты.</p><a class="btn" href="#/course">Программа</a> <a class="btn ghost" href="#/buy">Получить доступ</a></div>`;return}
  const done=lessonsDone(u); const unlocked=l=>l.n<=1||(u.lessons[l.n-1]&&u.lessons[l.n-1].done);
  app.innerHTML=`<a class="back" href="#/catalog">← Курсы</a><h1>${C.title}</h1>
    <div class="card"><div class="row"><b>Пройдено ${done} из 7 уроков</b><span class="muted">${Math.round(done/7*100)}%</span></div>${bar(done/7*100,'ok')}
    ${done===7?'<p class="good">🏆 Курс пройден! Повторите тест скорости, чтобы увидеть итог.</p>':''}</div>
    <div class="path">${C.lessons.slice(1).map(l=>{const d=u.lessons[l.n]&&u.lessons[l.n].done,ok=unlocked(l);return `<a class="node ${d?'done':ok?'open':'locked'}" ${ok?`href="#/lesson/${l.n}"`:''}><span class="dot">${d?'✓':ok?l.n:'🔒'}</span><span><b>${esc(l.title)}</b><small>${esc(l.short)}</small></span></a>`}).join('')}</div>`;
}
function lesson(n){
  const u=me(); if(!u||!u.access){go('#/learn');return}
  const L=C.lessons.find(l=>l.n===n); if(!L){go('#/learn');return}
  const d=u.lessons[n]&&u.lessons[n].done; const next=C.lessons.find(l=>l.n===n+1);
  app.innerHTML=`<a class="back" href="#/learn">← Карта курса</a><h1>${esc(L.title)}</h1>
    <div class="card video-ph"><div class="ph">🎬<p>Здесь будет видеоурок</p><small>В пробной версии платные видео не публикуются. На рабочей платформе они будут на защищённом сервере.</small></div></div>
    <div class="card"><p>${esc(L.text)}</p><h3>Задание</h3><ul>${L.tasks.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
      ${L.ask?`<label class="ask">Ваш ответ<textarea id="ans" rows="3" placeholder="Для чего мне этот курс...">${esc((u.lessons[n]&&u.lessons[n].answer)||'')}</textarea></label>`:''}
      ${L.files.length?`<h3>Материалы</h3><ul>${L.files.map(f=>`<li>📎 ${esc(f)}</li>`).join('')}</ul>`:''}
      ${L.games?`<p>${L.games.map(g=>`<a class="btn ghost" href="#/train/${g}">${C.games[g][0]} ${C.games[g][1]}</a>`).join(' ')}</p>`:''}
      ${L.n===7?'<p><a class="btn ghost" href="#/test/2">Итоговый замер (тест 2)</a></p>':''}
      <p>${d?'<span class="good">✓ Урок пройден</span>':'<button class="btn big" id="fin">Урок пройден · +100 очков</button>'} ${next&&d?`<a class="btn" href="#/lesson/${next.n}">Следующий урок ›</a>`:''}</p></div>`;
  const b=document.getElementById('fin');if(b)b.onclick=()=>{const a=document.getElementById('ans');Store.update(x=>{x.lessons[n]={done:true,date:new Date().toISOString(),answer:a?a.value:undefined}});Store.award('lesson'+n,100,L.title,1);Store.checkBadges();lesson(n)};
}

/* ---------- Профиль ---------- */
function profile(){
  const u=me(); if(!u){app.innerHTML=gate('Войдите, чтобы увидеть профиль.');return}
  const l=Store.level(u.xp), st=Store.streak(u);
  const hist=u.testHistory.slice(-8);
  const chart=hist.length?(()=>{const W=320,H=120,max=Math.max(...hist.map(h=>h.wpm),100)*1.15;const pts=hist.map((h,i)=>[hist.length===1?W/2:20+i*(W-40)/(hist.length-1),H-15-h.wpm/max*(H-30)]);
    return `<svg viewBox="0 0 ${W} ${H}" class="chart"><polyline fill="none" stroke="#3a5bd9" stroke-width="3" points="${pts.map(p=>p.join(',')).join(' ')}"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#3a5bd9"/><text x="${p[0]}" y="${p[1]-9}" text-anchor="middle" font-size="12" fill="#1f2a44">${hist[i].wpm}</text>`).join('')}</svg><p class="muted small">Слов в минуту по вашим тестам</p>`})():'<p class="muted">Пройдите тест скорости, чтобы появился график.</p>';
  app.innerHTML=`<div class="prof card"><div class="avatar">${esc(u.name[0]||'?').toUpperCase()}</div><div><h1>${esc(u.name)}</h1><p class="muted">${esc(u.email)}</p></div></div>
  <div class="grid3">
    <div class="card"><p class="muted">Уровень ${l.n}</p><h2>${l.title}</h2>${bar(l.pct)}<p class="small">${u.xp} очков · до следующего уровня ${l.to-u.xp}</p></div>
    <div class="card"><p class="muted">Серия</p><h2>🔥 ${st} ${st%10===1&&st!==11?'день':(st%10>=2&&st%10<=4&&(st<10||st>20))?'дня':'дней'}</h2><p class="small">Занимайтесь каждый день, чтобы серия росла</p></div>
    <div class="card"><p class="muted">Курс</p><h2>${u.access?lessonsDone(u)+' из 7':'не открыт'}</h2>${u.access?bar(lessonsDone(u)/7*100,'ok')+'<a class="btn small" href="#/learn">Продолжить</a>':'<a class="btn small" href="#/course">Узнать о курсе</a>'}</div>
  </div>
  ${dailyQuest(u)}
  <div class="card"><h2>Мои результаты</h2>${chart}
    <p>Тест 1: ${u.tests[1]?`<b>${u.tests[1].wpm}</b> сл/мин, усвоение ${u.tests[1].comp}%`:'<a href="#/test/1">пройти</a>'}<br>Тест 2: ${u.tests[2]?`<b>${u.tests[2].wpm}</b> сл/мин, усвоение ${u.tests[2].comp}%`:'<a href="#/test/2">пройти</a>'}</p>
    <p class="small muted">Пробный урок: ${trialDone(u)} из 8 · <a href="#/trial">открыть</a></p></div>
  <div class="card"><h2>Бейджи</h2><div class="badges">${Object.entries(Store.BADGES).map(([k,b])=>`<div class="badge ${u.badges[k]?'got':''}" title="${b[2]}"><i>${b[0]}</i><b>${b[1]}</b><small>${b[2]}</small></div>`).join('')}</div></div>
  <div class="card"><h2>Рекорды</h2><ul>${Object.entries(u.records).map(([g,r])=>`<li><b>${C.games[g][1]}:</b> ${Object.entries(r).map(([k,v])=>g==='schulte'?(k=>{const[z,m,l]=k.split('-');return z+'×'+z+(m==='let'?' буквы':' цифры')+(l?', сложность '+l:'')})(k)+': '+v.toFixed(1)+' с':g==='stroop'?v+' верных':g==='hanoi'?k.slice(1)+' дисков: '+v+' ходов':v+' сл/мин').join('; ')}</li>`).join('')||'<li class="muted">Пока нет. <a href="#/train">Попробуйте тренажёры</a></li>'}</ul></div>
  <div class="card"><h2>Последняя активность</h2><ul class="log">${u.log.slice(-8).reverse().map(x=>`<li><span>${esc(x.label)}</span><b>+${x.xp}</b></li>`).join('')||'<li class="muted">Пока пусто</li>'}</ul></div>
  <p><button class="btn ghost" id="out">Выйти</button></p>`;
  bindQuest();document.getElementById('out').onclick=()=>{Store.logout();go('#/')};
}

/* ---------- Админ-панель (демо) ---------- */
function adminSample(){
  const names=['Анна К.','Игорь М.','Мария С.','Олег П.','Елена В.','Дмитрий Л.','Ольга Н.','Павел Т.','Светлана Р.','Артём Ж.','Наталья Б.','Кирилл Ф.'];
  return names.map((n,i)=>{const bought=i%3===0||i===4, les=bought?[7,5,3,6,1][i%5]:0, t1=i<10, t2=i<6;const w1=180+i*17%90;
    return{name:n,email:'user'+(i+1)+'@example.com',sample:true,created:new Date(Date.now()-(i+1)*86400000*3).toISOString(),last:new Date(Date.now()-i*86400000*1.5).toISOString(),
      xp:30+i*55,tests:{...(t1?{1:{wpm:w1,comp:60+i%4*10}}:{}),...(t2?{2:{wpm:w1+60+i*8,comp:70+i%3*10}}:{})},trial:Object.fromEntries(Array.from({length:i<8?8-i%5:0},(_,k)=>[k,true])),
      access:bought,paid:bought?{amount:C.price,date:new Date(Date.now()-i*86400000*2).toISOString()}:null,lessons:Object.fromEntries(Array.from({length:les},(_,k)=>[k+1,{done:true}]))}});
}
function admin(){
  const showSample=sessionStorage.getItem('sr_sample')!=='0';
  const real=Store.allUsers(); const users=[...(showSample?adminSample():[]),...real];
  const cnt=f=>users.filter(f).length, total=users.length;
  const funnel=[['Зарегистрировались',total],['Прошли тест 1',cnt(u=>u.tests[1])],['Пробный урок (все 8 шагов)',cnt(u=>trialDone(u)>=8)],['Купили курс',cnt(u=>u.access)],['Прошли курс',cnt(u=>lessonsDone(u)>=7)]];
  const rev=users.filter(u=>u.paid).reduce((s,u)=>s+(u.paid.amount||0),0);
  const flt=sessionStorage.getItem('sr_flt')||'all';
  const list=users.filter(u=>flt==='all'||(flt==='paid'&&u.access)||(flt==='free'&&!u.access));
  app.innerHTML=`<h1>Админ-панель <span class="tag paid">демо</span></h1>
  <div class="demo-note">В пробной версии здесь видны <b>пользователи только этого браузера</b> и примеры для наглядности. На рабочей платформе на сервере будут <b>все</b> пользователи: кто вошёл, кто купил и как проходит курс.</div>
  <div class="kpis kp4"><div><b>${total}</b><span>пользователей</span></div><div><b>${cnt(u=>u.access)}</b><span>купили курс</span></div><div><b>${money(rev)}</b><span>выручка</span></div><div><b>${cnt(u=>Date.now()-new Date(u.last)<7*864e5)}</b><span>были за 7 дней</span></div></div>
  <div class="card"><h2>Воронка</h2>${funnel.map(([t,v])=>`<div class="fun"><span>${t}</span>${bar(total?v/total*100:0)}<b>${v}</b></div>`).join('')}</div>
  <div class="card"><div class="row"><h2>Пользователи</h2><span><select id="flt" class="sel"><option value="all">Все</option><option value="paid">Купили</option><option value="free">Не купили</option></select> <button class="btn small ghost" id="csv">Скачать CSV</button> <button class="btn small ghost" id="smp">${showSample?'Скрыть':'Показать'} примеры</button></span></div>
  <div class="tablewrap"><table><thead><tr><th>Имя</th><th>Почта</th><th>Регистрация</th><th>Был(а)</th><th>Уровень</th><th>Тест 1</th><th>Тест 2</th><th>Пробный</th><th>Курс</th><th>Уроки</th></tr></thead><tbody>
  ${list.map(u=>`<tr><td>${esc(u.name)}${u.sample?' <small class="muted">пример</small>':''}</td><td>${esc(u.email)}</td><td>${fmtDate(u.created)}</td><td>${fmtDate(u.last)}</td><td>${Store.level(u.xp).n}</td>
   <td>${u.tests[1]?u.tests[1].wpm:'—'}</td><td>${u.tests[2]?u.tests[2].wpm:'—'}</td><td>${trialDone(u)}/8</td><td>${u.access?'<span class="tag free">куплен</span>':'—'}</td>
   <td>${u.access?`<div class="mini">${bar(lessonsDone(u)/7*100,'ok')}</div> ${lessonsDone(u)}/7`:'—'}</td></tr>`).join('')||'<tr><td colspan="10" class="muted">Пока никого</td></tr>'}</tbody></table></div></div>`;
  const f=document.getElementById('flt');f.value=flt;f.onchange=()=>{sessionStorage.setItem('sr_flt',f.value);admin()};
  document.getElementById('smp').onclick=()=>{sessionStorage.setItem('sr_sample',showSample?'0':'1');admin()};
  document.getElementById('csv').onclick=()=>{const rows=[['Имя','Почта','Регистрация','Последний вход','Очки','Тест1 сл/мин','Тест2 сл/мин','Пробный шагов','Куплен','Уроков пройдено'],...list.map(u=>[u.name,u.email,u.created,u.last,u.xp,(u.tests[1]||{}).wpm||'',(u.tests[2]||{}).wpm||'',trialDone(u),u.access?'да':'нет',lessonsDone(u)])];
    const blob=new Blob(['﻿'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(';')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='polzovateli.csv';a.click()};
}

/* ---------- Маршрутизатор ---------- */
function route(){
  const parts=(location.hash||'#/').slice(2).split('/');const [r,a]=parts;
  window.scrollTo(0,0); chrome(); Store.touchDay();
  switch(r){
    case '':home();break; case 'course':course();break; case 'catalog':catalog();break;
    case 'register':authPage('register');break; case 'login':authPage('login');break;
    case 'test':testPage(+a||1);break; case 'trial':trial();break; case 'train':train(a);break;
    case 'buy':buy();break; case 'learn':learn();break; case 'lesson':lesson(+a);break;
    case 'me':profile();break; case 'admin':admin();break;
    default:home();
  }
  document.title=(r==='admin'?'Админ · ':'')+'Читай быстрее · Клуб РЕЛЕ';
}
window.addEventListener('hashchange',route);
route();
})();
