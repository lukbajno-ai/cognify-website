(() => {
  const root = document.querySelector('.inquiry');
  const get = (selector) => root.querySelector(selector);
  const many = (selector) => [...root.querySelectorAll(selector)];
  const topics = many('.topics button');
  const samples = many('.samples p');
  const drafts = topics.map(() => '');
  const form = get('form');
  const {
    Message: message,
    Name: person,
    Email: address,
    Company: company,
    Phone: phone,
    Consent: consent,
  } = form.elements;
  const submit = get('[type="submit"]');
  if (window.top !== window.self) {
    form.target = '_blank';
    form.rel = 'noopener';
  }
  const projects = {
    andrzej: ['Andrzej', 0],
    taskpilot: ['TaskPilot', 3],
    socialboost: ['SocialBoost', 4],
  };
  const id = new URLSearchParams(location.search).get('projekt');
  const project = Object.hasOwn(projects, id) ? projects[id] : null;
  let projectLine = '';
  function setProject(active) {
    projectLine = active ? form.dataset.interest + ' ' + project[0] + '.' : '';
    for (const note of many('.project')) {
      note.textContent = projectLine;
      note.hidden = !active;
    }
    for (const link of document.querySelectorAll('.lang a'))
      link.search = active ? '?projekt=' + id : '';
    if (!active && project) {
      const url = new URL(location.href);
      url.searchParams.delete('projekt');
      history.replaceState(history.state, '', url);
    }
  }
  let selected = 0;
  const ribbon = get('.ribbons');
  for (let i = 0; i < 34; i++) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const u = i / 33;
    path.setAttribute(
      'd',
      `M0 ${88 - 50 * u} C125 ${96 - 170 * u} 155 ${-30 + 188 * u} 246 ${72 - 20 * u} S375 ${114 - 140 * u} 480 ${36 + 58 * u}`,
    );
    ribbon.append(path);
  }
  function show(step) {
    root.dataset.step = step;
    submit.disabled = step !== 3;
    consent.checked = false;
    get('.counter span').textContent = '0' + step;
    for (const selector of ['.guide > section', 'h1 span', '.lead span']) {
      many(selector).forEach((el, i) => (el.hidden = i !== step - 1));
    }
    get('h1').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function update() {
    drafts[selected] = message.value;
    message.setCustomValidity(
      message.value.trim().length < 20 ? get('.draft-actions small').textContent : '',
    );
    get('.sample').disabled = message.value.trim() !== '';
  }
  topics.forEach((topic, i) => {
    topic.onclick = () => {
      if (projectLine && i !== project[1]) setProject(false);
      selected = i;
      get('.topic-line strong').textContent = topic.querySelector('span').textContent;
      many('label[for=draft] span').forEach((el, index) => (el.hidden = index !== i));
      message.placeholder = samples[i].textContent.trim().replace(/\s+/g, ' ');
      message.value = drafts[i];
      update();
      show(2);
    };
  });
  get('.sample').onclick = () => {
    message.value = message.placeholder;
    update();
    message.focus({ preventScroll: true });
    if (message.getBoundingClientRect().top < 68) message.scrollIntoView({ block: 'center' });
  };
  message.oninput = update;
  get('.change-topic').onclick = () => {
    show(1);
    topics[selected].focus({ preventScroll: true });
  };
  function sender() {
    return [person, address, company, phone]
      .map((field) => field.value.trim())
      .filter(Boolean)
      .join(' · ');
  }
  function review() {
    update();
    person.value = person.value.trim();
    if (![message, person, address].every((field) => field.reportValidity())) return;
    get('.review-inquiry h2').textContent = get('.topic-line strong').textContent;
    get('.message-copy').textContent = message.value.trim();
    get('.sender').textContent = sender();
    show(3);
  }
  get('.review').onclick = review;
  get('.edit').onclick = () => show(2);
  get('.restart').onclick = () => {
    drafts.fill('');
    form.reset();
    get('details').open = false;
    get('.message-copy').textContent = get('.sender').textContent = '';
    if (projectLine) setProject(false);
    show(1);
  };
  form.addEventListener('submit', (event) => {
    if (root.dataset.step !== '3' || event.submitter !== submit) {
      event.preventDefault();
      return;
    }
    // Po automatycznym uzupełnieniu zmienionych danych pokaż je przed wysyłką.
    if (
      get('.sender').textContent !== sender() ||
      get('.message-copy').textContent !== message.value.trim()
    ) {
      event.preventDefault();
      review();
    }
  });
  form.addEventListener('formdata', (event) => {
    const topic = get('.topic-line strong').textContent;
    event.formData.set(
      'Message',
      [projectLine, topic, message.value.trim()].filter(Boolean).join('\n\n'),
    );
  });
  form.hidden = false;
  if (project) {
    setProject(true);
    topics[project[1]].click();
  }
})();
