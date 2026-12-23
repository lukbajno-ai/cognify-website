// Niezależny podgląd bez formularza wysyłkowego i bez zapisywania danych w przeglądarce.
(() => {
  const root = document.querySelector('.inquiry');
  const get = (selector) => root.querySelector(selector);
  const many = (selector) => [...root.querySelectorAll(selector)];
  const topics = many('.topics button');
  const samples = many('.samples p');
  const drafts = topics.map(() => '');
  const message = get('#draft'),
    person = get('#person'),
    address = get('#address');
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
  get('.review').onclick = () => {
    update();
    if (![message, person, address].every((field) => field.reportValidity())) return;
    get('.review-inquiry h2').textContent = get('.topic-line strong').textContent;
    get('.message-copy').textContent = message.value.trim();
    get('.sender').textContent = person.value.trim() + ' · ' + address.value.trim();
    show(3);
  };
  get('.edit').onclick = () => show(2);
  get('.restart').onclick = () => {
    drafts.fill('');
    for (const input of [person, address, message]) input.value = input.defaultValue;
    get('.message-copy').textContent = get('.sender').textContent = '';
    show(1);
  };
})();
