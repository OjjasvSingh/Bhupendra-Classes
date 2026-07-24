document.addEventListener('DOMContentLoaded', () => {
  const termBody = document.getElementById('termBody');
  if (!termBody) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const script = [
    { type: 'cmd', text: 'bhupendra-classes enroll --stream "Non-Medical (Class 11)"' },
    { type: 'out', text: 'Checking available seats...' },
    { type: 'out', text: 'Subjects: Physics, Chemistry, Math  →  6 seats left' },
    { type: 'out', text: 'Next step: book a free demo class to confirm your slot.' },
    { type: 'cmd', text: 'bhupendra-classes streams --list' },
    { type: 'out', text: '✓ Foundation (Class 1–10)   ✓ Non-Medical' },
    { type: 'out', text: '✓ Medical                   ✓ Commerce' },
    { type: 'out', text: '✓ Humanities                 ✓ IT / AI / Physical Ed. (electives)' },
  ];

  function renderStatic(){
    termBody.innerHTML = script.map(l => {
      if (l.type === 'cmd') return `<div class="terminal-line"><span class="p">➜</span> <span class="cmd">${l.text}</span></div>`;
      return `<div class="terminal-line terminal-out">${l.text}</div>`;
    }).join('') + '<span class="cursor"></span>';
  }

  async function typeLine(el, text, speed){
    for (let i = 0; i <= text.length; i++){
      el.textContent = text.slice(0, i);
      await new Promise(r => setTimeout(r, speed));
    }
  }

  async function runTerminal(){
    if (reduceMotion){ renderStatic(); return; }
    termBody.innerHTML = '';
    for (const line of script){
      const div = document.createElement('div');
      div.className = 'terminal-line' + (line.type === 'out' ? ' terminal-out' : '');
      if (line.type === 'cmd'){
        div.innerHTML = '<span class="p">➜</span> <span class="cmd"></span>';
        termBody.appendChild(div);
        await typeLine(div.querySelector('.cmd'), line.text, 22);
      } else {
        div.textContent = line.text;
        termBody.appendChild(div);
        await new Promise(r => setTimeout(r, 220));
      }
    }
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    termBody.appendChild(cursor);
  }

  runTerminal();
});
