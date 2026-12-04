/* Хранилище. В пробной версии (GitHub Pages) данные лежат в браузере (localStorage).
   Когда переедем на свой сервер, заменяется ТОЛЬКО этот файл: те же методы, но запросы к API. */
(function(){
  const KEY='sr_platform_v1';
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{users:{},session:null}}catch(e){return{users:{},session:null}}};
  const save=s=>localStorage.setItem(KEY,JSON.stringify(s));
  const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const LEVELS=['Новичок','Читатель','Следопыт','Скорочтец','Мастер','Гроссмейстер','Легенда'];
  const hash=async t=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sr:'+t));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')};
  const newUser=(name,email,ph)=>({name,email,pwd:ph,created:new Date().toISOString(),last:new Date().toISOString(),
    xp:0,log:[],tests:{},testHistory:[],trial:{},lessons:{},access:false,paid:null,records:{},badges:{},quest:{}});

  const Store={
    today,
    state:load,
    me(){const s=load();return s.session?s.users[s.session]||null:null},
    async register(name,email,pwd){
      email=email.trim().toLowerCase(); const s=load();
      if(!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Проверьте адрес почты');
      if(pwd.length<6) throw new Error('Пароль — не короче 6 символов');
      if(s.users[email]) throw new Error('Этот адрес уже зарегистрирован — войдите');
      s.users[email]=newUser(name.trim()||'Читатель',email,await hash(pwd)); s.session=email; save(s);
      Store.award('register',10,'Регистрация'); return Store.me();
    },
    async login(email,pwd){
      email=email.trim().toLowerCase(); const s=load(); const u=s.users[email];
      if(!u||u.pwd!==await hash(pwd)) throw new Error('Неверная почта или пароль');
      u.last=new Date().toISOString(); s.session=email; save(s);
      Store.touchDay(); return u;
    },
    logout(){const s=load();s.session=null;save(s)},
    update(fn){const s=load();const u=s.session&&s.users[s.session];if(!u)return null;fn(u);save(s);return u},
    touchDay(){Store.update(u=>{u.days=u.days||[];const t=today();if(!u.days.includes(t))u.days.push(t)})},
    /* Начисление очков. cap — сколько раз в день этот вид действий даёт очки (защита от накрутки). */
    award(kind,xp,label,cap){
      let gained=0;
      Store.update(u=>{
        const t=today(); u.days=u.days||[]; if(!u.days.includes(t))u.days.push(t);
        const cnt=u.log.filter(l=>l.kind===kind&&l.day===t).length;
        if(cap&&cnt>=cap) return;
        u.xp+=xp; gained=xp; u.log.push({kind,xp,label,day:t,ts:Date.now()});
      });
      Store.checkBadges(); return gained;
    },
    level(xp){const n=Math.floor((1+Math.sqrt(1+4*xp/50))/2);const from=50*n*(n-1),to=50*(n+1)*n;
      return{n,title:LEVELS[Math.min(n-1,LEVELS.length-1)],from,to,pct:Math.round((xp-from)/(to-from)*100)}},
    streak(u){const days=new Set(u.days||[]);let n=0;const d=new Date();
      const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
      if(!days.has(f(d)))d.setDate(d.getDate()-1);
      while(days.has(f(d))){n++;d.setDate(d.getDate()-1)} return n},
    BADGES:{
      first_test:['🧭','Первый замер','Прошли тест скорости чтения'],
      both_tests:['📈','До и после','Прошли оба теста скорости'],
      faster:['🚀','Стали быстрее','Скорость во втором тесте выросла на 20%+'],
      trial_done:['🎓','Пробный урок пройден','Прошли все шаги пробного урока'],
      streak3:['🔥','3 дня подряд','Занимались 3 дня подряд'],
      streak7:['🌋','Неделя подряд','Занимались 7 дней подряд'],
      lvl3:['⭐','Уровень 3','Набрали 300 очков'],
      trainer4:['🎮','Все тренажёры','Попробовали все четыре тренажёра'],
      course_start:['🗝️','Вход в курс','Открыли платный курс'],
      course_done:['🏆','Курс пройден','Прошли все 7 уроков']
    },
    checkBadges(){
      Store.update(u=>{
        const give=k=>{if(!u.badges[k])u.badges[k]=new Date().toISOString()};
        if(u.tests[1])give('first_test'); if(u.tests[1]&&u.tests[2])give('both_tests');
        if(u.tests[1]&&u.tests[2]&&u.tests[2].wpm>=u.tests[1].wpm*1.2)give('faster');
        if(Object.keys(u.trial).length>=8)give('trial_done');
        const st=Store.streak(u); if(st>=3)give('streak3'); if(st>=7)give('streak7');
        if(u.xp>=300)give('lvl3');
        if(['schulte','stroop','hanoi','rsvp'].every(k=>u.records[k]))give('trainer4');
        if(u.access)give('course_start'); if(Object.keys(u.lessons).length>=7)give('course_done');
      });
    },
    /* Задание дня: 3 тренажёра по дате */
    quest(u){
      const all=['schulte','stroop','hanoi','rsvp']; const d=new Date(); const k=d.getFullYear()*372+d.getMonth()*31+d.getDate();
      const pick=all.filter((_,i)=>i!==k%4); const t=today(); const done=u.log.filter(l=>l.day===t&&l.kind.startsWith('game:')).map(l=>l.kind.slice(5));
      return{items:pick.map(g=>({game:g,done:done.includes(g)})),claimed:u.quest[t]}
    },
    claimQuest(){let ok=false;Store.update(u=>{const q=Store.quest(u);const t=today();
      if(!q.claimed&&q.items.every(i=>i.done)){u.quest[t]=true;u.xp+=30;u.log.push({kind:'quest',xp:30,label:'Задание дня выполнено',day:t,ts:Date.now()});ok=true}});return ok},
    /* Админ-сводка по пользователям этого браузера */
    allUsers(){return Object.values(load().users)},
    exportAll(){return JSON.stringify(load(),null,1)}
  };
  window.Store=Store;
})();
