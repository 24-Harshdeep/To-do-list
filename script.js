const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const confettiContainer = document.getElementById('confetti-container');

function createTaskElement(taskText) {
  const li = document.createElement('li');
  li.className = 'task-card';

  const content = document.createElement('div');
  content.className = 'content';

  const completeBtn = document.createElement('button');
  completeBtn.className = 'complete-btn';
  completeBtn.setAttribute('aria-label','Complete task');
  completeBtn.textContent = '✅';

  const span = document.createElement('span');
  span.className = 'task-text';
  span.textContent = taskText;

  const actions = document.createElement('div');
  actions.className = 'actions';

  const editBtn = document.createElement('button');
  editBtn.textContent = '✏️';
  editBtn.className = 'edit';
  editBtn.onclick = (e) => {
    e.stopPropagation();
    if (li.classList.contains('animating')) return;
    
    // Add shake animation
    li.classList.add('shake');
    setTimeout(() => li.classList.remove('shake'), 500);
    
    const newText = prompt('Edit task:', span.textContent);
    if (newText && newText.trim()) {
      // Fade out text, update, fade in
      span.style.opacity = '0';
      span.style.transition = 'opacity 0.15s ease';
      setTimeout(() => {
        span.textContent = newText.trim();
        span.style.opacity = '1';
      }, 150);
    }
  };

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = '🗑️';
  deleteBtn.className = 'delete';
  deleteBtn.onclick = (e) => { 
    e.stopPropagation(); 
    if (li.classList.contains('animating')) return;
    animateDelete(li);
  };

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  // visible complete button then text
  content.appendChild(completeBtn);
  content.appendChild(span);
  li.appendChild(content);
  li.appendChild(actions);

  // click the task text or the complete button to complete it and run animations
  function triggerComplete(e){
    e.stopPropagation();
    if (li.classList.contains('animating')) return;
    animateComplete(li);
  }
  span.addEventListener('click', triggerComplete);
  completeBtn.addEventListener('click', triggerComplete);

  taskList.appendChild(li);
}

function animateComplete(li) {
  // Simple slide-only completion with a short celebration emoji
  if (li.classList.contains('animating')) return;
  li.classList.add('animating', 'complete');

  // Create celebration emoji near the card
  const emoji = document.createElement('div');
  emoji.className = 'celebration';
  emoji.textContent = '🎉';
  document.body.appendChild(emoji);

  // Position emoji above the card (centered)
  const rect = li.getBoundingClientRect();
  const left = rect.left + rect.width / 2;
  const top = rect.top - 8; // slightly above
  emoji.style.left = `${left}px`;
  emoji.style.top = `${top}px`;

  // Remove emoji after animation ends
  emoji.addEventListener('animationend', () => {
    emoji.remove();
  });

  // After a tiny delay let the user see the emoji then slide out
  setTimeout(() => {
    li.classList.add('slide-out');
  }, 220);

  // remove after slide-out transition (listen for transform)
  li.addEventListener('transitionend', function onTrans(e) {
    if (e.propertyName.includes('transform')) {
      li.removeEventListener('transitionend', onTrans);
      li.remove();
    }
  });
}

function animateDelete(li) {
  li.classList.add('animating');
  
  // Shake then scale down and fade
  li.classList.add('shake-delete');
  
  setTimeout(() => {
    li.classList.add('scale-out');
  }, 400);

  // Remove after animation
  setTimeout(() => {
    li.remove();
  }, 800);
}

function spawnConfetti(count = 25) {
  const colors = ['#ff6b6b','#ffd93d','#6bcB77','#4d8cff','#a86bff','#ff85a1','#45e3ff'];
  const rect = document.body.getBoundingClientRect();
  const cx = rect.width / 2;

  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    const color = colors[Math.floor(Math.random()*colors.length)];
    el.style.background = color;
    const angle = (Math.random() - 0.5) * Math.PI * 0.8; // spread
    const dist = 100 + Math.random() * 160;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist + 50 + Math.random() * 100;
    el.style.setProperty('--tx', tx + 'px');
    el.style.setProperty('--ty', ty + 'px');
    el.style.left = '50%';
    frag.appendChild(el);

    // remove after animation
    el.addEventListener('animationend', () => el.remove());
  }
  confettiContainer.appendChild(frag);
}

addBtn.addEventListener('click', () => {
  const text = taskInput.value.trim();
  if (!text) return alert('Please enter a task.');
  createTaskElement(text);
  taskInput.value = '';
  taskInput.focus();
});

taskInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') addBtn.click();
});
