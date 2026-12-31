const API_BASE = 'https://jsnerds-1.onrender.com';

const progress = document.getElementById('module-progress-bar');
const m_title = document.getElementById('player-header-title');
const p_counter = document.getElementById('player-step-counter');
const main_title = document.getElementById('player-lesson-title');
const topic = document.getElementById('player-lesson-topic');
const content = document.getElementById('myC');
const back = document.getElementById('player-prev-btn');
const next = document.getElementById('player-next-btn');
const example = document.querySelector('#player-example-code');
const copy = document.getElementById('copy-example-btn');
const quest = document.getElementById('question-panel');
const promptEl = document.querySelector('#q-prompt');
const hintEl = document.getElementById('q-hint');
const submit = document.querySelector('#q-submit-btn');
const input = document.getElementById('q-input');
const feedbackBox = document.getElementById('q-feedback-box');
const feedbackIcon = document.getElementById('q-feedback-icon');
const feedbackText = document.getElementById('q-feedback-text');

let answers = [];
let ans = '';
let currentLevel = 1;
let totalModules = 1;

function readStoredLevel() {
  try {
    const rawLevel = localStorage.getItem('level');
    if (!rawLevel) return 1;

    const parsed = JSON.parse(rawLevel);
    if (typeof parsed === 'object' && parsed !== null) {
      return Math.max(1, Number(parsed.level) || 1);
    }
    return Math.max(1, Number(parsed) || 1);
  } catch {
    return 1;
  }
}

function saveLevelAndSyncUrl(levelValue) {
  const safeLevel = Math.max(1, Number(levelValue) || 1);
  localStorage.setItem('level', JSON.stringify({ level: safeLevel }));

  const url = new URL(window.location.href);
  url.searchParams.set('lvl', String(safeLevel));
  window.history.replaceState({}, '', url.toString());

  return safeLevel;
}

function syncQueryWithLocalStorage() {
  const storedLevel = readStoredLevel();
  const params = new URLSearchParams(window.location.search);
  const queryLvl = Number(params.get('lvl'));

  if (queryLvl !== storedLevel) {
    return saveLevelAndSyncUrl(storedLevel);
  }

  return storedLevel;
}

function showFeedback(message, isCorrect) {
  feedbackBox.classList.remove('is-hidden', 'is-correct', 'is-error');
  feedbackBox.classList.add(isCorrect ? 'is-correct' : 'is-error');
  feedbackIcon.className = isCorrect
    ? 'fa-solid fa-circle-check'
    : 'fa-solid fa-circle-exclamation';
  feedbackText.textContent = message;
}

function hideFeedback() {
  feedbackBox.classList.add('is-hidden');
  feedbackBox.classList.remove('is-correct', 'is-error');
}

async function getData() {
  try {
    currentLevel = syncQueryWithLocalStorage();

    const response = await fetch(`${API_BASE}/level?lvl=${currentLevel}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const body = await response.json();

    totalModules = Number(body.len) || 1;
    main_title.textContent = body.name;
    m_title.textContent = `Module ${currentLevel} / ${totalModules}`;

    let loop = 0;
    const totalItems = Array.isArray(body.items) ? body.items.length : 0;
    const len = Math.max(0, totalItems - 1);

    function renderStep() {
      if (totalItems === 0) return;

      const item = body.items[loop];
      topic.textContent = item.name;
      content.textContent = item.description;
      example.textContent = item.example ?? '';

      p_counter.textContent = `${loop + 1} / ${totalItems}`;
      progress.style.width = `${((loop + 1) / totalItems) * 100}%`;

      quest.classList.add('is-hidden');
      hideFeedback();
    }

    renderStep();

    next.addEventListener('click', () => {
      if (loop >= len) {
        if (body.question) {
          promptEl.textContent = body.question.prompt ?? '';
          if (hintEl) hintEl.textContent = body.question.hint || '';
          answers = Array.isArray(body.question.acceptedAnswers)
            ? body.question.acceptedAnswers
            : [];
          ans = body.question.ans ?? '';
        }

        hideFeedback();
        input.value = '';
        quest.classList.remove('is-hidden');
        input.focus();
        return;
      }

      loop++;
      renderStep();
    });

    back.addEventListener('click', () => {
      if (!quest.classList.contains('is-hidden')) {
        quest.classList.add('is-hidden');
        hideFeedback();
        return;
      }

      if (loop === 0) return;
      loop--;
      renderStep();
    });
  } catch (err) {
    console.log(err.message);
  }
}

getData();

copy.onclick = async () => {
  if (example.textContent.trim() === '') return;

  try {
    await navigator.clipboard.writeText(example.textContent);
    const label = copy.querySelector('span');
    if (label) {
      const original = label.textContent;
      label.textContent = 'Copied!';
      setTimeout(() => {
        label.textContent = original;
      }, 1500);
    }
  } catch (err) {
    console.log('Copy failed:', err.message);
  }
};

function checkAnswer() {
  const userVal = input.value.trim();

  if (userVal === '') {
    showFeedback('Please type an answer first.', false);
    return;
  }

  const normalizedUser = userVal.toLowerCase();
  const normalizedAns = String(ans).trim().toLowerCase();
  const normalizedAccepted = answers.map((a) => String(a).trim().toLowerCase());

  const isCorrect =
    normalizedUser === normalizedAns || normalizedAccepted.includes(normalizedUser);

  if (isCorrect) {
    if (currentLevel >= totalModules) {
      saveLevelAndSyncUrl(totalModules);
      showFeedback('All modules complete!', true);
      return;
    }

    const nextLevel = currentLevel + 1;
    saveLevelAndSyncUrl(nextLevel);
    showFeedback(`Correct! Moving to Level ${nextLevel}...`, true);

    setTimeout(() => {
      window.location.reload();
    }, 500);
  } else {
    showFeedback('Not quite. Try again!', false);
  }
}

submit.addEventListener('click', checkAnswer);

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    checkAnswer();
  }
});
