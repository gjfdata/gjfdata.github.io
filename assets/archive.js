// 목록 페이지: index.html의 <ol class="days"> 날짜 목록을 읽어 달력을 그리고, 고른 날짜의 카드 미리보기와 제목을 보여준다.
// 새 날짜는 목록에 <li> 한 줄만 추가하면 된다. 제목은 그 날짜 페이지에서 그때그때 읽어 오므로 따로 만들 파일이 없다.
// 이 파일이 실행되지 않으면 원래 목록이 그대로 보인다.
// 공휴일(대체공휴일 포함): 우주항공청 월력요항 기준. 임시공휴일이 생기거나 해가 바뀌면 여기에 더한다.
var HOLIDAYS={
  '2026-12-25':'성탄절',
  '2027-01-01':'신정','2027-02-06':'설 연휴','2027-02-07':'설날','2027-02-08':'설 연휴','2027-02-09':'대체 휴일','2027-03-01':'삼일절',
  '2027-05-01':'노동절','2027-05-03':'대체 휴일','2027-05-05':'어린이날','2027-05-13':'부처님 오신날','2027-06-06':'현충일',
  '2027-07-17':'제헌절','2027-07-19':'대체 휴일','2027-08-15':'광복절','2027-08-16':'대체 휴일',
  '2027-09-14':'추석 연휴','2027-09-15':'추석','2027-09-16':'추석 연휴','2027-10-03':'개천절','2027-10-04':'대체 휴일',
  '2027-10-09':'한글날','2027-10-11':'대체 휴일','2027-12-25':'성탄절','2027-12-27':'대체 휴일'
};
function showArchive(){
  var ol=document.querySelector('ol.days'), days={}, months={};
  [].forEach.call(ol.querySelectorAll('a[href^="daily/"]'),function(a){
    var m=a.getAttribute('href').match(/^daily\/((\d{4}-\d{2})-\d{2})\/$/); if(!m)return;
    days[m[1]]=m[0];
    (months[m[2]]=months[m[2]]||[]).push(m[1]);
  });
  var dates=Object.keys(days).sort(), last=dates[dates.length-1]; if(!last)return;
  var keys=Object.keys(months).sort(), years=keys.map(function(k){return k.slice(0,4);}).filter(function(y,i,a){return a.indexOf(y)===i;}).reverse();
  var cur, cache={};

  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function add(p){for(var i=1;i<arguments.length;i++)p.appendChild(arguments[i]);return p;}
  function btn(cls,text,fn){var b=el('button',cls,text);b.type='button';b.onclick=fn;return b;}
  function press(b,on){b.setAttribute('aria-pressed',on);}
  function pad(n){return (n<10?'0':'')+n;}
  function newest(prefix){return dates.filter(function(d){return d.indexOf(prefix)===0;}).pop();}
  function label(d){return +d.slice(5,7)+'월 '+(+d.slice(8))+'일 '+'일월화수목금토'[new Date(+d.slice(0,4),d.slice(5,7)-1,+d.slice(8)).getDay()]+'요일';}

  var yr=el('div','years'), mo=el('div','months'), ch=el('h2'), table=el('table');
  yr.setAttribute('role','group'); yr.setAttribute('aria-label','연도');
  mo.setAttribute('role','group'); mo.setAttribute('aria-label','월');
  ch.id='cal-title'; table.setAttribute('aria-labelledby','cal-title');
  // 연도나 월을 바꾸면 그 안에서 가장 최근 날짜를 연다
  years.forEach(function(y){var b=btn('',y+'년',function(){pick(newest(y));});b.value=y;yr.appendChild(b);});
  for(var i=1;i<=12;i++){var mb=btn('',i+'월',function(){pick(newest(cur.slice(0,5)+this.value));});mb.value=pad(i);mo.appendChild(mb);}
  var toNew=btn('newest','최신 날짜로',function(){pick(last);dh.focus();});
  var cal=add(el('section','cal'),yr,mo,add(el('div','calhead'),ch,toNew),table);
  cal.setAttribute('aria-label','날짜 고르기');

  var prev=btn('','‹',function(){step(-1);}), next=btn('','›',function(){step(1);}), dh=el('h2');
  prev.setAttribute('aria-label','이전 발행일'); next.setAttribute('aria-label','다음 발행일');
  dh.tabIndex=-1; dh.style.outline='none'; dh.setAttribute('aria-live','polite');
  var sheet=el('a','sheet'), img=el('img'), open=el('a','btn','카드와 출처 보기'), titles=el('ol','titles');
  img.width=1200; img.height=900; sheet.appendChild(img);
  var day=add(el('section','day'),add(el('div','dayhead'),prev,dh,next),sheet,open,titles);
  day.setAttribute('aria-label','고른 날짜의 카드');

  function drawCal(d){
    var ym=d.slice(0,7), y=+d.slice(0,4), m=+d.slice(5,7);
    [].forEach.call(yr.children,function(b){press(b,b.value===d.slice(0,4));});
    [].forEach.call(mo.children,function(b){b.disabled=!months[d.slice(0,5)+b.value];press(b,b.value===d.slice(5,7));});
    ch.textContent=y+'년 '+m+'월'; toNew.hidden=d===last;
    if(!cur||cur.slice(0,7)!==ym){
      table.textContent='';
      var row=table.createTHead().insertRow();
      '일월화수목금토'.split('').forEach(function(w){var th=el('th',w==='일'?'red':w==='토'?'blue':'',w);th.scope='col';row.appendChild(th);});
      var body=table.createTBody(), first=new Date(y,m-1,1).getDay(), n=new Date(y,m,0).getDate();
      // 달을 바꿔도 아래 내용이 흔들리지 않게 늘 6주로 그린다
      for(var c=0;c<42;c++){
        if(c%7===0)row=body.insertRow();
        var td=row.insertCell(), k=c-first+1, id=ym+'-'+pad(k); if(k<1||k>n)continue;
        var hol=HOLIDAYS[id]; td.className=hol||c%7===0?'red':c%7===6?'blue':'';
        var box=td;
        if(days[id]){box=btn('','',function(){pick(this.value,true);}); box.value=id; box.setAttribute('aria-label',label(id)+(hol?' '+hol:'')); td.appendChild(box);}
        box.appendChild(el('span','',k)); if(hol)box.appendChild(el('small','',hol));
      }
    }
    [].forEach.call(table.querySelectorAll('button'),function(b){press(b,b.value===d);});
  }

  function drawDay(d){
    var href=days[d], i=dates.indexOf(d);
    dh.textContent=label(d); prev.disabled=i===0; next.disabled=i===dates.length-1;
    sheet.href=open.href=href; img.src=href+'preview.jpg'; img.alt=label(d)+' 카드 미리보기';
    titles.textContent='';
    load(href).then(function(list){
      if(cur!==d)return; // 읽는 사이 다른 날짜를 골랐으면 버린다
      list.forEach(function(t,n){titles.appendChild(add(el('li'),el('span','',n+1),el('div','',t)));});
    }).catch(function(){
      if(cur===d)titles.appendChild(el('p','','제목을 불러오지 못했습니다. 위 버튼을 누르면 카드와 제목을 볼 수 있습니다.'));
    });
  }
  function load(href){
    if(!cache[href]){
      cache[href]=fetch(href).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
        var doc=new DOMParser().parseFromString(t,'text/html');
        var list=[].map.call(doc.querySelectorAll('ol > li > div > b'),function(b){return b.textContent;});
        if(!list.length)throw 0; return list;
      });
      cache[href].catch(function(){delete cache[href];});
    }
    return cache[href];
  }

  function show(d){drawCal(d);cur=d;drawDay(d);}
  // 고른 날짜를 주소에 남겨, 카드를 보고 '뒤로' 돌아와도 같은 날짜가 보이게 한다
  function pick(d,jump){
    show(d); history.replaceState(null,'','#'+d);
    // 한 줄로 쌓이는 좁은 화면에서는 달력 아래에 있는 그날 카드로 내려 준다
    if(jump&&day.offsetTop>cal.offsetTop+50)day.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  }
  function step(n){pick(dates[dates.indexOf(cur)+n]);}

  // 처음 여는 날짜: 주소의 #YYYY-MM-DD → 직전에 보던 날짜별 페이지 → 최신
  function start(){
    var from=document.referrer.indexOf(location.origin+'/')===0&&document.referrer.match(/\/daily\/(\d{4}-\d{2}-\d{2})\//);
    return [location.hash.slice(1),from&&from[1],last].filter(function(d){return dates.indexOf(d)>=0;})[0];
  }
  window.addEventListener('hashchange',function(){show(start());});

  ol.closest('.w').classList.add('wide');
  ol.parentNode.replaceChild(add(el('div','arc'),cal,day),ol);
  show(start());
}
