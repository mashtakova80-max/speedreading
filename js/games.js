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
  const LEVELS=[[1,'1. С подсветкой','Нужная буква подсвечена: учимся находить её боковым зрением'],[2,'2. Без подсветки','Классическая таблица: ищете сами'],[3,'3. Буквы меняются по кругу','После каждого верного нажатия все символы сдвигаются по кругу, нужно следить за ними']];
  let size=5,mode='num',lvl=1;
  /* Сдвиг символов на один шаг по часовой стрелке в каждом кольце таблицы */
  const rotate=(cells,n)=>{
    const out=cells.slice();
    for(let k=0;k<Math.floor((n+1)/2);k++){
      const lo=k,hi=n-1-k;if(lo>=hi)continue;const pos=[];
      for(let c=lo;c<=hi;c++)pos.push(lo*n+c);
      for(let r=lo+1;r<=hi;r++)pos.push(r*n+hi);
      for(let c=hi-1;c>=lo;c--)pos.push(hi*n+c);
      for(let r=hi-1;r>lo;r--)pos.push(r*n+lo);
      for(let i=0;i<pos.length;i++)out[pos[(i+1)%pos.length]]=cells[pos[i]];
    }
    return out;
  };
  const setup=()=>{
    root.innerHTML='';
    root.appendChild($('p',{class:'lead'},'Смотрите в центр таблицы и находите символы по порядку <b>боковым зрением</b>, не двигая глаз. Нажимайте на них по возрастанию.'));
    root.appendChild($('p',{class:'muted small'},'Размер таблицы'));
    const row=$('div',{class:'opts'});
    [3,4,5,6].forEach(n=>row.appendChild($('button',{class:'chip'+(n===size?' on':''),onclick:()=>{size=n;setup()}},n+'×'+n)));
    row.appendChild($('span',{class:'sp'}));
    [['num','Цифры'],['let','Буквы']].forEach(([m,t])=>row.appendChild($('button',{class:'chip'+(m===mode?' on':''),onclick:()=>{mode=m;setup()}},t)));
    root.appendChild(row);
    root.appendChild($('p',{class:'muted small'},'Сложность'));
    const lv=$('div',{class:'levels'});
    LEVELS.forEach(([n,t,d])=>lv.appendChild($('button',{class:'lvl'+(n===lvl?' on':''),onclick:()=>{lvl=n;setup()}},`<b>${t}</b><small>${d}</small>`)));
    root.appendChild(lv);
    root.appendChild($('button',{class:'btn big',onclick:play},'Начать'));
  };
  const play=()=>{
    const total=size*size; const symbols=mode==='num'?Array.from({length:total},(_,i)=>i+1):LET.slice(0,Math.min(total,LET.length));
    const n=symbols.length; let next=0,mist=0; const t0=performance.now();
    let cells=shuffle(symbols).map(s=>({s,found:false}));
    root.innerHTML=''; const info=$('div',{class:'gbar'},`<span>Найдите: <b id="tgt">${symbols[0]}</b></span><span id="tm">0,0 с</span>`);
    const grid=$('div',{class:'schulte',style:`grid-template-columns:repeat(${size},1fr);--n:${size}`});
    root.appendChild(info);root.appendChild(grid);
    const draw=()=>{
      grid.innerHTML='';
      cells.forEach(c=>{
        const cls='cell'+(c.found&&lvl===1?' ok':'')+(lvl===1&&!c.found&&c.s===symbols[next]?' hint':'');
        grid.appendChild($('button',{class:cls,onclick:ev=>press(c,ev.currentTarget)},c.s));
      });
    };
    const press=(c,el)=>{
      if(c.s===symbols[next]){
        c.found=true;next++;
        if(next>=n){draw();clearInterval(iv);finish((performance.now()-t0)/1000);return}
        info.querySelector('#tgt').textContent=symbols[next];
        if(lvl===3)cells=rotate(cells,size);
        draw();
      }else{mist++;el.classList.add('bad');setTimeout(()=>el.classList.remove('bad'),250)}
    };
    draw();
    const iv=setInterval(()=>{const e=info.querySelector('#tm');if(e)e.textContent=fmt((performance.now()-t0)/1000)+' с'},100);
    const finish=sec=>{
      const key=size+'-'+mode+'-'+lvl; const best=((Store.me().records.schulte||{})[key]);
      const isNew=rec('schulte',key,sec,(a,b)=>a<b); const xp=15+(lvl-1)*5+(isNew?10:0);const g=done('schulte',xp,'Таблица Шульте '+size+'×'+size+', сложность '+lvl);
      resultBox(root,`<h3>Готово: ${fmt(sec)} с</h3><p>Сложность ${lvl}, ошибок: ${mist}. ${isNew?'🎉 <b>Новый личный рекорд</b> для этих настроек!':(best?'Ваш рекорд: '+fmt(best)+' с':'Это ваш первый результат для этих настроек.')}</p>${xpLine(g?xp:0)}`,setup);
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
  const ideal=k=>Math.pow(2,k)-1;
  const table=()=>`<table class="ideal"><thead><tr><th>Дисков</th>${[3,4,5,6,7].map(k=>`<th>${k}</th>`).join('')}</tr></thead><tbody><tr><td>Ходов</td>${[3,4,5,6,7].map(k=>`<td><b>${ideal(k)}</b></td>`).join('')}</tr></tbody></table>`;
  const setup=()=>{root.innerHTML='';
    root.appendChild($('p',{class:'lead'},'Перенесите всю башню на <b>правый</b> стержень. Большой диск всегда лежит внизу: класть его на маленький нельзя. Двигайте по одному диску: <b>перетащите верхний диск мышью или пальцем</b> на другой стержень (можно и нажать на стержень-источник, затем на стержень-цель).'));
    const row=$('div',{class:'opts'});[3,4,5,6,7].forEach(k=>row.appendChild($('button',{class:'chip'+(k===n?' on':''),onclick:()=>{n=k;setup()}},k+' дисков')));
    root.appendChild(row);
    root.appendChild($('p',{class:'muted small'},'Идеальное решение (минимум ходов, меньше сделать нельзя):'));
    root.appendChild($('div',{class:'ideal-wrap'},table()));
    root.appendChild($('button',{class:'btn big',onclick:play},'Начать'))};
  const play=()=>{
    const pegs=[Array.from({length:n},(_,i)=>n-i),[],[]]; /* снизу вверх: самый большой первым */
    let sel=null,moves=0,over=false;root.innerHTML='';
    const bar=$('div',{class:'gbar'},`<span>Ходов: <b id="mv">0</b></span><span class="muted">идеально: <b>${ideal(n)}</b></span>`);
    const msg=$('div',{class:'hmsg muted small'},' ');
    const board=$('div',{class:'hanoi'});
    const again=$('button',{class:'btn ghost small',onclick:play},'Начать заново');
    root.appendChild(bar);root.appendChild(board);root.appendChild(msg);root.appendChild(again);
    root.appendChild($('div',{class:'ideal-wrap'},table()));
    const say=(t,bad)=>{msg.textContent=t;msg.classList.toggle('bad',!!bad)};
    const draw=()=>{board.innerHTML='';pegs.forEach((p,i)=>{
      const el=$('div',{class:'peg'+(sel===i?' sel':''),'data-p':i});
      p.forEach((d,k)=>{const top=k===p.length-1;
        el.appendChild($('div',{class:'disc d'+d+(top?' top':''),'data-p':i,style:`width:${30+d*(62/n)}%`}))});
      board.appendChild(el)})};
    const tryMove=(a,b)=>{
      if(a===b||!pegs[a].length)return false;
      const d=pegs[a][pegs[a].length-1],top=pegs[b][pegs[b].length-1];
      if(top&&d>top){say('Так нельзя: большой диск нельзя класть на маленький.',true);return false}
      pegs[b].push(pegs[a].pop());moves++;bar.querySelector('#mv').textContent=moves;say(' ');
      if(pegs[2].length===n)finish();
      return true};
    const finish=()=>{over=true;const isNew=rec('hanoi','n'+n,moves,(a,b)=>a<b);const xp=10+5*n+(moves===ideal(n)?10:0);const g=done('hanoi',xp,'Ханойская башня, '+n+' дисков');
      setTimeout(()=>resultBox(root,`<h3>Башня перенесена за ${moves} ходов</h3><p>${moves===ideal(n)?'🎯 <b>Идеально!</b> Это минимально возможное число ходов.':'Идеальное решение для '+n+' дисков — <b>'+ideal(n)+'</b> ходов. Попробуйте уложиться в него.'} ${isNew?'🎉 Личный рекорд.':''}</p>${xpLine(g?xp:0)}`,setup),400)};
    /* Перетаскивание и нажатия через pointer events */
    let drag=null;
    board.addEventListener('pointerdown',e=>{
      if(over)return;const pegEl=e.target.closest('.peg');if(!pegEl)return;const i=+pegEl.dataset.p;
      const isTop=e.target.classList.contains('top');
      drag={from:i,x:e.clientX,y:e.clientY,moved:false,el:isTop?e.target:null,id:e.pointerId};
      if(drag.el){try{drag.el.setPointerCapture(e.pointerId)}catch(_){}} e.preventDefault()});
    board.addEventListener('pointermove',e=>{
      if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(drag.el&&(drag.moved||Math.hypot(dx,dy)>8)){drag.moved=true;drag.el.classList.add('dragging');drag.el.style.transform=`translate(${dx}px,${dy}px)`;
        board.querySelectorAll('.peg').forEach(p=>p.classList.remove('over'));
        drag.el.style.pointerEvents='none';const t=document.elementFromPoint(e.clientX,e.clientY);drag.el.style.pointerEvents='';
        const p=t&&t.closest&&t.closest('.peg');if(p)p.classList.add('over')}});
    const end=e=>{
      if(!drag)return;const d=drag;drag=null;
      if(d.moved&&d.el){
        d.el.style.pointerEvents='none';const t=document.elementFromPoint(e.clientX,e.clientY);d.el.style.pointerEvents='';
        const p=t&&t.closest&&t.closest('.peg');sel=null;
        if(p)tryMove(d.from,+p.dataset.p);
        if(!over)draw();
      }else{
        const t=document.elementFromPoint(e.clientX,e.clientY);const p=t&&t.closest&&t.closest('.peg');const i=p?+p.dataset.p:d.from;
        if(sel===null){if(pegs[i].length)sel=i}else{tryMove(sel,i);sel=null}
        if(!over)draw();
      }};
    board.addEventListener('pointerup',end);
    board.addEventListener('pointercancel',()=>{drag=null;sel=null;draw()});
    draw();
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
