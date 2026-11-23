(function(){
 const nodes=[...document.querySelectorAll('[data-save]')];const key='data-ai-topic03-lab';
 const get=()=>Object.fromEntries(nodes.map(el=>[el.id,el.value]));
 const status=document.getElementById('save-status');
 function save(){try{localStorage.setItem(key,JSON.stringify(get()));status.textContent='Черновик сохранён локально. Для сдачи скачайте отчёт.'}catch(e){status.textContent='Локальное хранение недоступно. Скачайте отчёт перед выходом со страницы.'}}
 try{const v=JSON.parse(localStorage.getItem(key)||'{}');nodes.forEach(el=>{if(v[el.id]!==undefined)el.value=v[el.id]})}catch(e){}
 nodes.forEach(el=>el.addEventListener('input',save));
 const labels={student:'Фамилия и группа',structure:'1. Структура',counts:'2. Числовые проверки',issues:'3. Журнал проблем',ai_response:'4. Запрос и ответ ИИ',ai_check:'5. Проверка двух утверждений',conclusion:'6. Итоги',declaration:'7. Декларация об использовании ИИ'};
 function report(){const v=get();const parts=['# Лабораторная работа №3: Паспорт качества данных','Дисциплина: Данные как основа ИИ','Исходный файл: smart_campus_tema03.csv',''];Object.entries(labels).forEach(([k,label])=>{parts.push('## '+label,v[k]||'(не заполнено)','')});return parts.join('\n')}
 document.getElementById('download-report').addEventListener('click',()=>{Site.download('laboratornaya_03_kachestvo_dannyh.md',report(),'text/markdown;charset=utf-8');save()});
 document.getElementById('copy-report').addEventListener('click',()=>Site.copy(report()));
 document.getElementById('clear-report').addEventListener('click',()=>{if(confirm('Удалить все ответы из черновика?')){nodes.forEach(el=>el.value='');try{localStorage.removeItem(key)}catch(e){}status.textContent='Черновик очищен.'}});
})();
