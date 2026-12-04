/* Тренажёры: Шульте, Струп, Ханойская башня, скоростное чтение. Каждый рисуется в переданный элемент. */
(function(){
const $=(t,a={},h='')=>{const e=document.createElement(t);for(const k in a){if(k==='class')e.className=a[k];else if(k.startsWith('on'))e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k])}e.innerHTML=h;return e};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=t=>t.toFixed(1).replace('.',',');
const rec=(game,key,val,better)=>{let isNew=false;Store.update(u=>{u.records[game]=u.records[game]||{};const old=u.records[game][key];if(old===undefined||better(val,old)){u.records[game][key]=val;isNew=old!==undefined}});return isNew};
const done=(game,xp,label)=>{const g=Store.award('game:'+game,xp,label,3);Store.checkBadges();return g};
const resultBox=(root,html,again)=>{root.innerHTML='';const b=$('div',{class:'result'},html);const btn=$('button',{class:'btn',onclick:again},'Ещё раз');b.appendChild(btn);root.appendChild(b)};
const xpLine=g=>g?`<p class="xp-gain">+${g} очков ⚡</p>`:`<p class="muted">Очки за этот тренажёр сегодня уже набраны (3 подхода в день). Тренируйтесь для результата, а завтра очки снова пойдут.</p>`;

const Games={};

/* ---------- Таблицы Шульте ---------- */
Games.schulte=function(root){
  const LET='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ'.split('');
  let size=5,mode='num';
  const setup=()=>{
    root.innerHTML='';
    root.appendChild($('p',{class:'lead'},'Смотрите в центр таблицы и находите символы по порядку <b>боковым зрением</b>, не двигая глаз. Нажимайте на них по возрастанию.'));
    const row=$('div',{class:'opts'});
    [3,4,5,6].forEach(n=>row.appendChild($('button',{class:'chip'+(n===size?' on':''),onclick:()=>{size=n;setup()}},n+'×'+n)));
    row.appendChild($('span',{class:'sp'}));
    [['num','Цифры'],['let','Буквы']].forEach(([m,t])=>row.appendChild($('button',{class:'chip'+(m===mode?' on':''),onclick:()=>{mode=m;setup()}},t)));
    root.appendChild(row);
    root.appendChild($('button',{class:'btn big',onclick:play},'Начать'));
  };
  const play=()=>{
    const total=size*size; const symbols=mode==='num'?Array.from({length:total},(_,i)=>i+1):LET.slice(0,Math.min(total,LET.length));
    const n=symbols.length; let next=0,mist=0; const t0=performance.now();
    root.innerHTML=''; const info=$('div',{class:'gbar'},`<span>Найдите: <b id="tgt">${symbols[0]}</b></span><span id="tm">0,0 с</span>`);
    const grid=$('div',{class:'schulte',style:`grid-template-columns:repeat(${size},1fr)`});
    shuffle(symbols).forEach(s=>grid.appendChild($('button',{class:'cell',onclick:ev=>{
      if(s===symbols[next]){ev.target.classList.add('ok');next++;if(next>=n){clearInterval(iv);finish((performance.now()-t0)/1000)}else info.querySelector('#tgt').textContent=symbols[next]}
      else{mist++;ev.target.classList.add('bad');setTimeout(()=>ev.target.classList.remove('bad'),250)}
    }},s)));
    root.appendChild(info);root.appendChild(grid);
    const iv=setInterval(()=>{const e=info.querySelector('#tm');if(e)e.textContent=fmt((performance.now()-t0)/1000)+' с'},100);
    const finish=sec=>{
      const key=size+'-'+mode; const best=((Store.me().records.schulte||{})[key]);
      const isNew=rec('schulte',key,sec,(a,b)=>a<b); const g=done('schulte',15+(isNew?10:0),'Таблица Шульте '+size+'×'+size);
      resultBox(root,`<h3>Готово: ${fmt(sec)} с</h3><p>Ошибок: ${mist}. ${isNew?'🎉 <b>Новый личный рекорд</b> для этого размера!':(best?'Ваш рекорд: '+fmt(best)+' с':'Это ваш первый результат для этого размера.')}</p>${xpLine(g?(15+(isNew?10:0)):0)}`,setup);
    };
  };
  setup();
};

/* ---------- Тест Струпа ---------- */
Games.stroop=function(root){
  const C=[['красный','#e03131'],['синий','#1c64f2'],['зелёный','#2b9348'],['жёлтый','#e8a500']];
  const setup=()=>{root.innerHTML='';
    root.appendChild($('p',{class:'lead'},'Слово написано цветом. Нажмите на кнопку с названием <b>цвета, которым оно написано</b>, а не на то, что оно значит. 30 секунд.'));
    root.appendChild($('button',{class:'btn big',onclick:play},'Начать'))};
  const play=()=>{
    let ok=0,bad=0,left=30,cur;root.innerHTML='';
    const bar=$('div',{class:'gbar'},`<span>Верно: <b id="ok">0</b></span><span id="lf">30 с</span>`);
    const word=$('div',{class:'stroop-word'});const btns=$('div',{class:'stroop-btns'});
    const nextWord=()=>{const w=C[Math.floor(Math.random()*4)];let c;do{c=C[Math.floor(Math.random()*4)]}while(Math.random()<.85&&c===w);cur=c;word.textContent=w[0];word.style.color=c[1]};
    shuffle(C).forEach(c=>btns.appendChild($('button',{class:'btn',onclick:()=>{if(left<=0)return;if(c===cur){ok++;bar.querySelector('#ok').textContent=ok}else bad++;nextWord()}},c[0])));
    root.appendChild(bar);root.appendChild(word);root.appendChild(btns);nextWord();
    const iv=setInterval(()=>{left--;bar.querySelector('#lf').textContent=left+' с';if(left<=0){clearInterval(iv);finish()}},1000);
    const finish=()=>{const isNew=rec('stroop','best',ok,(a,b)=>a>b);const xp=10+Math.min(20,Math.floor(ok/2));const g=done('stroop',xp,'Тест Струпа');
      resultBox(root,`<h3>Верных ответов: ${ok}</h3><p>Ошибок: ${bad}. ${isNew?'🎉 <b>Новый рекорд</b>!':'Рекорд: '+Store.me().records.stroop.best}</p>${xpLine(g?xp:0)}`,setup)};
  };
  setup();
};

/* ---------- Ханойская башня ---------- */
Games.hanoi=function(root){
  let n=4;
  const setup=()=>{root.innerHTML='';
    root.appendChild($('p',{class:'lead'},'Перенесите всю башню на правый стержень. Двигать можно по одному диску, большой на маленький класть нельзя. Нажмите на стержень, откуда берёте диск, затем на тот, куда кладёте.'));
    const row=$('div',{class:'opts'});[3,4,5,6].forEach(k=>row.appendChild($('button',{class:'chip'+(k===n?' on':''),onclick:()=>{n=k;setup()}},k+' диска')));
    root.appendChild(row);root.appendChild($('button',{class:'btn big',onclick:play},'Начать'))};
  const play=()=>{
    const pegs=[Array.from({length:n},(_,i)=>n-i),[],[]];let sel=null,moves=0;root.innerHTML='';
    const bar=$('div',{class:'gbar'},`<span>Ходов: <b id="mv">0</b></span><span class="muted">минимум: ${Math.pow(2,n)-1}</span>`);
    const board=$('div',{class:'hanoi'});root.appendChild(bar);root.appendChild(board);
    const draw=()=>{board.innerHTML='';pegs.forEach((p,i)=>{const el=$('div',{class:'peg'+(sel===i?' sel':''),onclick:()=>click(i)});
      p.slice().reverse().forEach(d=>el.appendChild($('div',{class:'disc d'+d,style:`width:${28+d*(60/n)}%`})));board.appendChild(el)})};
    const click=i=>{
      if(sel===null){if(pegs[i].length)sel=i}
      else{if(sel!==i){const d=pegs[sel][pegs[sel].length-1],top=pegs[i][pegs[i].length-1];
          if(!top||d<top){pegs[i].push(pegs[sel].pop());moves++;bar.querySelector('#mv').textContent=moves}}
        sel=null}
      draw();
      if(pegs[2].length===n){const isNew=rec('hanoi','n'+n,moves,(a,b)=>a<b);const xp=10+5*n;const g=done('hanoi',xp,'Ханойская башня, '+n+' диска');
        const opt=Math.pow(2,n)-1;
        setTimeout(()=>resultBox(root,`<h3>Башня перенесена за ${moves} ходов</h3><p>${moves===opt?'🎯 Идеально: это минимально возможное число ходов!':'Минимум для '+n+' дисков — '+opt+'. Попробуйте уложиться в него.'} ${isNew?'🎉 Личный рекорд.':''}</p>${xpLine(g?xp:0)}`,setup),300)}
    };draw();
  };
  setup();
};

/* ---------- Тренажёр скорости чтения (по одному слову) ---------- */
Games.rsvp=function(root){
  let wpm=300,idx=0;
  const texts=()=>window.TESTS.map(t=>({title:'Текст «'+(t.id===1?'Вечер и лес':'Умные животные')+'»',text:t.text}));
  const setup=()=>{root.innerHTML='';
    root.appendChild($('p',{class:'lead'},'Слова появляются по одному на одном месте — глазам не нужно двигаться по строке. Начните с комфортной скорости и постепенно прибавляйте. Главное — понимать, о чём текст.'));
    const sel=$('select',{class:'sel'});texts().forEach((t,i)=>sel.appendChild($('option',{value:i},t.title)));
    const rng=$('input',{type:'range',min:150,max:900,step:50,value:wpm,class:'rng'});const lab=$('b',{},wpm+' слов/мин');
    rng.addEventListener('input',()=>{wpm=+rng.value;lab.textContent=wpm+' слов/мин'});
    const box=$('div',{class:'opts col'});box.appendChild($('label',{},'Текст'));box.appendChild(sel);box.appendChild($('label',{},'Скорость: '));box.lastChild.appendChild(lab);box.appendChild(rng);
    root.appendChild(box);root.appendChild($('button',{class:'btn big',onclick:()=>play(texts()[sel.value].text)},'Читать'))};
  const play=text=>{
    const words=text.replace(/\s+/g,' ').trim().split(' ');let i=0,stop=false;root.innerHTML='';
    const disp=$('div',{class:'rsvp'});const pg=$('div',{class:'gbar'},`<span id="p">0%</span><span>${wpm} сл/мин</span>`);
    const stopBtn=$('button',{class:'btn ghost',onclick:()=>{stop=true;setup()}},'Остановить');
    root.appendChild(pg);root.appendChild(disp);root.appendChild(stopBtn);
    const show=w=>{const o=Math.max(0,Math.min(Math.floor((w.length-1)/3),w.length-1));disp.innerHTML=`<span class="l">${w.slice(0,o)}</span><span class="o">${w[o]}</span><span class="r">${w.slice(o+1)}</span>`};
    const tick=()=>{if(stop)return;if(i>=words.length){finish();return}
      const w=words[i++];show(w);pg.querySelector('#p').textContent=Math.round(i/words.length*100)+'%';
      let d=60000/wpm;if(/[.!?…]$/.test(w))d*=2;else if(/[,;:—–]$/.test(w))d*=1.5;if(w.length>9)d*=1.2;setTimeout(tick,d)};
    const finish=()=>{const isNew=rec('rsvp','max',wpm,(a,b)=>a>b);const g=done('rsvp',10,'Тренажёр скорости, '+wpm+' сл/мин');
      resultBox(root,`<h3>Текст прочитан на скорости ${wpm} слов в минуту</h3><p>${isNew?'🎉 Новый максимум скорости в тренажёре.':'Максимум: '+Store.me().records.rsvp.max+' сл/мин.'} Попробуйте пересказать прочитанное — так проверяется понимание.</p>${xpLine(g?10:0)}`,setup)};
    setTimeout(tick,600);
  };
  setup();
};
window.Games=Games;
})();
