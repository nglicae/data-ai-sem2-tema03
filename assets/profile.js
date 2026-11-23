(function(){
 const dataset=window.CAMPUS_DATA;if(!dataset)return;
 const data=dataset.rows,fields=dataset.fields;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const idCount={};data.forEach(r=>idCount[r.record_id]=(idCount[r.record_id]||0)+1);
 const categories=['room','ventilation_mode'];
 function issues(r){
  const found=[];
  if(fields.some(k=>String(r[k]).trim()===''))found.push(['missing','Пропуск']);
  if(idCount[r.record_id]>1)found.push(['duplicate','Повтор ID']);
  if(r.room&&/^[аa]|^А /i.test(r.room.trim()) && r.room.trim()!=='А-101' && r.room.trim()!=='А-102')found.push(['format','Аудитория']);
  if(r.ventilation_mode&&!['авто','ручной'].includes(r.ventilation_mode))found.push(['format','Категория']);
  if(!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(r.measured_at)||Number((r.measured_at||'').slice(8,10))>31)found.push(['format','Дата']);
  if(/[\s]/.test(r.co2_ppm.trim()))found.push(['format','Формат числа']);
  if((r.temperature_c!==''&&(Number(r.temperature_c)<0||Number(r.temperature_c)>45))||(r.people_count!==''&&(Number(r.people_count)<0||Number(r.people_count)>60))||(r.co2_ppm!==''&&!Number.isNaN(Number(r.co2_ppm))&&(Number(r.co2_ppm)<=0||Number(r.co2_ppm)>3000))) found.push(['review','Проверить число']);
  return found;
 }
 const table=document.getElementById('data-preview'),search=document.getElementById('search-rows'),filter=document.getElementById('issue-filter'),summary=document.getElementById('rows-summary');
 function draw(){
  const query=search.value.toLowerCase().trim(),flag=filter.value;
  const shown=data.filter(r=>(!query||fields.some(k=>r[k].toLowerCase().includes(query)))&&(flag==='all'||issues(r).some(x=>x[0]===flag)));
  let html='<thead><tr>'+fields.map(k=>'<th>'+esc(k)+'</th>').join('')+'<th>Сигналы</th></tr></thead><tbody>';
  shown.forEach(r=>{let flags=issues(r),unique=[...new Set(flags.map(x=>x[1]))];html+='<tr>'+fields.map(k=>'<td>'+((r[k]||'').trim()?esc(r[k]):'<span style="color:#7b8b99">∅</span>')+'</td>').join('')+'<td>'+unique.map(t=>{let x=flags.find(x=>x[1]===t);return '<span class="flag '+x[0]+'">'+esc(t)+'</span>'}).join('')+'</td></tr>'});
  table.innerHTML=html+'</tbody>';summary.textContent='Показано '+shown.length+' из '+data.length+' строк. Подозрительный сигнал не означает доказанную ошибку.';
 }
 search.addEventListener('input',draw);filter.addEventListener('change',draw);document.getElementById('show-all').addEventListener('click',()=>{search.value='';filter.value='all';draw()});draw();
 const select=document.getElementById('column-select');fields.forEach(k=>{let o=document.createElement('option');o.value=k;o.textContent=k;select.append(o)});
 function drawProfile(){
  const k=select.value,vals=data.map(r=>r[k]),nonempty=vals.filter(v=>v.trim()!==''),counts={};
  nonempty.forEach(v=>counts[v]=(counts[v]||0)+1);
  const sorted=Object.entries(counts).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ru')).slice(0,10);
  const display=document.getElementById('column-profile');
  let out='<div class="row" style="flex-wrap:wrap;margin:15px 0"><span class="profile-stat"><strong>'+vals.length+'</strong><small>всего значений</small></span><span class="profile-stat"><strong>'+nonempty.length+'</strong><small>непустых</small></span><span class="profile-stat"><strong>'+ (vals.length-nonempty.length)+'</strong><small>пропусков</small></span><span class="profile-stat"><strong>'+Object.keys(counts).length+'</strong><small>различных непустых</small></span></div>';
  out+='<h3>Наиболее частые значения</h3><div class="table-scroll"><table class="data-table"><thead><tr><th>Значение</th><th>Количество</th></tr></thead><tbody>'+sorted.map(([v,n])=>'<tr><td>'+esc(v)+'</td><td>'+n+'</td></tr>').join('')+'</tbody></table></div>';
  const numbers=nonempty.filter(v=>/^[-+]?\d+(?:\.\d+)?$/.test(v)).map(Number);
  if(numbers.length>=1&&numbers.length>=nonempty.length*0.6)out+='<p><strong>Числовые значения:</strong> '+numbers.length+' из '+nonempty.length+' непустых; минимум '+Math.min(...numbers)+', максимум '+Math.max(...numbers)+'. Остальные записи требуют отдельной проверки формата.</p>';
  else out+='<p class="small">Числовой диапазон не строится: поле категориальное или содержит значения, требующие проверки формата.</p>';
  display.innerHTML=out;
 }
 select.addEventListener('change',drawProfile);drawProfile();
 const questions=[
  {q:'Сколько в учебной выгрузке строк данных без заголовка?',options:['96','98','100','8'],correct:1,why:'Файл содержит 98 строк наблюдений и 8 столбцов.'},
  {q:'Сколько уникальных идентификаторов record_id найдено?',options:['98','97','96','94'],correct:2,why:'Дважды встречаются M006 и M014, поэтому уникальных ID 96.'},
  {q:'Сколько всего пустых ячеек в таблице?',options:['0','4','6','8'],correct:2,why:'Шесть пропусков, каждый в отдельном поле.'},
  {q:'Что показывает повтор M006?',options:['Две одинаковые строки','Две разные суммы заказа','Две разные аудитории','Отсутствующую дату'],correct:0,why:'M006 повторяет целиком одну и ту же строку. Но решение об удалении всё равно требует правил.'},
  {q:'Как правильно описать M014?',options:['Это точно технический дубликат','Повторный ID с конфликтующим co2_ppm','У него отсутствует ID','Он не относится к набору'],correct:1,why:'У двух M014 совпадает идентификатор и другие поля, но различается co2_ppm (737 и 1890).'},
  {q:'Что означает пустая ячейка co2_ppm в M007?',options:['Концентрация равна нулю','Датчик исправен','Значение отсутствует','Показание меньше нормы'],correct:2,why:'Пустота не означает нулевое значение.'},
  {q:'Что следует сделать с 4100 ppm в M088?',options:['Удалить без проверки','Объявить неисправностью датчика','Зафиксировать и проверить', 'Снизить до 1000'],correct:2,why:'Высокое значение может быть реальным или ошибочным: нужна проверка источника.'},
  {q:'Почему запись «1 200» в co2_ppm требует проверки?',options:['Это всегда 1.2','Число содержит пробел и может распознаться как текст','Это отрицательное число','В нём отсутствует номер помещения'],correct:1,why:'Формат с внутренним пробелом не соответствует остальным числовым значениям.'},
  {q:'Как корректно описать «2026-10-35 12:30»?',options:['Это допустимая дата','Значение не соответствует существующему календарному дню','Необходимо заменить на 2026-10-05 без подтверждения','Эту строку можно удалить'],correct:1,why:'35-го октября не бывает. Правильную дату из одной записи определить нельзя.'},
  {q:'Что является результатом этапа диагностики?',options:['Таблица с автоматически исправленными значениями','Удаление всех выбросов','Журнал проверяемых проблем и вопросов к источнику','Обученная нейросеть'],correct:2,why:'На теме 3 фиксируются наблюдения и правила, очистка рассматривается на теме 4.'}
 ];
 window.renderQuiz('profile-quiz',questions);
})();
