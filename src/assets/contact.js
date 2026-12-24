(() => {
  const form = document.querySelector('#napisz');
  if (window.top !== window.self) {
    form.target = '_blank';
    form.rel = 'noopener';
  }
  const projects = { andrzej: 'Andrzej', taskpilot: 'TaskPilot', socialboost: 'SocialBoost' };
  const id = new URLSearchParams(location.search).get('projekt');
  const project = form.querySelector('.project');
  if (Object.hasOwn(projects, id)) {
    project.textContent = form.dataset.interest + ' ' + projects[id] + '.';
    project.hidden = false;
    for (const link of document.querySelectorAll('.lang a')) link.search = '?projekt=' + id;
  }
  // Zachowaj format wiadomości obsługiwany przez obecny formularz PHP,
  // także gdy klient nie podaje opisu lub wpisuje tylko kilka słów.
  form.addEventListener('formdata', ({ formData }) => {
    const description = formData.get('Message').trim();
    formData.set(
      'Message',
      [form.dataset.request, project.textContent, description].filter(Boolean).join('\n\n'),
    );
  });
  const ribbon = document.querySelector('.ribbons');
  for (let i = 0; i < 34; i++) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const u = i / 33;
    path.setAttribute(
      'd',
      `M0 ${88 - 50 * u} C125 ${96 - 170 * u} 155 ${-30 + 188 * u} 246 ${72 - 20 * u} S375 ${114 - 140 * u} 480 ${36 + 58 * u}`,
    );
    ribbon.append(path);
  }
})();
