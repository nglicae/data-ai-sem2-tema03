(function(){
 function renderQuiz(targetId, questions){
  const mount=document.getElementById(targetId);if(!mount)return;
  let answered=0,score=0;
  const header=document.createElement('div');header.className='tldr';header.textContent='Ответов: 0 / '+questions.length+'. Правильных: 0';mount.appendChild(header);
  questions.forEach((q,i)=>{
   const card=document.createElement('div');card.className='q-card';
   const label=document.createElement('div');label.className='meta';label.textContent='Вопрос '+(i+1)+' из '+questions.length;card.appendChild(label);
   const title=document.createElement('h3');title.textContent=q.q;card.appendChild(title);
   const explain=document.createElement('div');explain.className='answer-explain';explain.hidden=true;
   q.options.forEach((answer,j)=>{
    const btn=document.createElement('button');btn.type='button';btn.className='opt';btn.textContent=answer;
    btn.onclick=()=>{
     if(card.dataset.answered)return;
     card.dataset.answered='yes';answered++;
     if(j===q.correct){score++;btn.classList.add('correct')}else{btn.classList.add('wrong');card.querySelectorAll('.opt')[q.correct].classList.add('correct')}
     card.querySelectorAll('.opt').forEach(b=>b.disabled=true);
     explain.hidden=false;explain.textContent=(j===q.correct?'Верно. ':'Правильный ответ выделен. ')+q.why;
     header.textContent='Ответов: '+answered+' / '+questions.length+'. Правильных: '+score;
    };card.appendChild(btn);
   });
   card.appendChild(explain);mount.appendChild(card);
  });
 }
 window.renderQuiz=renderQuiz;
})();
