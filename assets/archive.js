// 목록 페이지: index.html의 <ol class="days"> 날짜 목록을 읽어 최신호 + 연도·월 선택 + 달력으로 바꿔 보여준다.
// 새 날짜는 목록에 <li> 한 줄만 추가하면 된다. 이 파일이 실행되지 않으면 원래 목록이 그대로 보인다.
function showArchive(){
  var ol=document.querySelector('ol.days'), days={}, months={};
  [].forEach.call(ol.querySelectorAll('a[href^="daily/"]'),function(a){
    var m=a.getAttribute('href').match(/^daily\/((\d{4}-\d{2})-\d{2})\/$/); if(!m)return;
    var s=a.closest('li').querySelector('.s');
    days[m[1]]={href:a.getAttribute('href'),title:a.textContent,sub:s?s.textContent:''};
    months[m[2]]=(months[m[2]]||0)+1;
  });
  var dates=Object.keys(days).sort(), last=dates[dates.length-1]; if(!last)return;
  var keys=Object.keys(months).sort(), years=keys.map(function(k){return k.slice(0,4);}).filter(function(y,i,a){return a.indexOf(y)===i;}).reverse();

  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function pad(n){return (n<10?'0':'')+n;}

  var top=el('a','latest'), box=el('div'); top.href=days[last].href;
  box.appendChild(el('b','',days[last].title)); box.appendChild(el('span','s',days[last].sub));
  top.appendChild(el('em','','최신')); top.appendChild(box);

  var cal=el('section','cal'), yr=el('div','years'), mo=el('div','months'), h=el('h2'), table=el('table');
  cal.setAttribute('aria-label','날짜로 찾기'); h.id='cal-title'; h.setAttribute('aria-live','polite'); table.setAttribute('aria-labelledby','cal-title');
  yr.setAttribute('role','group'); yr.setAttribute('aria-label','연도'); mo.setAttribute('role','group'); mo.setAttribute('aria-label','월');
  years.forEach(function(y){
    var b=el('button','',y+'년'); b.type='button'; b.value=y;
    // 연도를 바꾸면 그 해에서 가장 최근 달을 연다
    b.onclick=function(){pick(keys.filter(function(k){return k.slice(0,4)===y;}).pop());};
    yr.appendChild(b);
  });
  for(var i=1;i<=12;i++)(function(m){
    var b=el('button','',m+'월'); b.type='button'; b.value=pad(m);
    b.onclick=function(){pick(cur.slice(0,5)+b.value);};
    mo.appendChild(b);
  })(i);

  var cur;
  function draw(ym){
    cur=ym; var y=+ym.slice(0,4), m=+ym.slice(5);
    [].forEach.call(yr.children,function(b){b.setAttribute('aria-pressed',b.value===ym.slice(0,4));});
    [].forEach.call(mo.children,function(b){b.disabled=!months[ym.slice(0,5)+b.value];b.setAttribute('aria-pressed',b.value===ym.slice(5));});
    h.textContent=y+'년 '+m+'월'; h.appendChild(el('small','',months[ym]+'일 발행'));
    table.textContent='';
    var row=table.createTHead().insertRow();
    '일월화수목금토'.split('').forEach(function(d){var th=el('th','',d);th.scope='col';row.appendChild(th);});
    var body=table.createTBody(), first=new Date(y,m-1,1).getDay(), n=new Date(y,m,0).getDate();
    // 달마다 높이가 달라 아래 내용이 흔들리지 않게 늘 6주로 그린다
    for(var c=0;c<42;c++){
      if(c%7===0)row=body.insertRow();
      var td=row.insertCell(), d=c-first+1; if(d<1||d>n)continue;
      var it=days[ym+'-'+pad(d)]; if(!it){td.textContent=d;continue;}
      var a=el('a','',d); a.href=it.href; a.title=it.title+', '+it.sub; a.setAttribute('aria-label',a.title); td.appendChild(a);
    }
  }
  // 고른 달을 주소에 남겨, 카드를 보고 '뒤로' 돌아와도 같은 달이 보이게 한다
  function pick(ym){draw(ym);history.replaceState(null,'','#'+ym);}

  // 처음 여는 달: 주소의 #YYYY-MM → 직전에 보던 날짜별 페이지의 달 → 최신 달
  function start(){
    var from=document.referrer.indexOf(location.origin+'/')===0&&document.referrer.match(/\/daily\/(\d{4}-\d{2})-\d{2}\//);
    return [location.hash.slice(1),from&&from[1],last.slice(0,7)].filter(function(k){return Object.prototype.hasOwnProperty.call(months,k);})[0];
  }
  draw(start());
  window.addEventListener('hashchange',function(){draw(start());});

  [yr,mo,h,table].forEach(function(e){cal.appendChild(e);});
  ol.parentNode.insertBefore(top,ol); ol.parentNode.replaceChild(cal,ol);
}
