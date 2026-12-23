// Demonstracje działają wyłącznie w pamięci bieżącej strony.
(() => {
  const panel = document.querySelector('.workbench');
  if (!panel) return;
  const find = (selector) => panel.querySelector(selector);
  const items = (selector) => [...panel.querySelectorAll(selector)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (find('.queue')) {
    const button = find('button');
    const labels = items('button span');
    const counters = items('dd');
    const meter = find('.meter');
    const total = 200;
    function update(done) {
      const review = Math.floor(done / 10);
      const values = [total - done, done - review, review];
      counters.forEach((counter, index) => (counter.textContent = values[index]));
      meter.style.setProperty('--arc', (done / total) * 360 + 'deg');
      find('.meter b').textContent = done;
    }
    button.onclick = () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      button.setAttribute('aria-disabled', 'true');
      labels.forEach((label, index) => (label.hidden = index !== 1));
      const status = find('output');
      status.textContent = labels[1].textContent;
      const start = performance.now();
      function tick() {
        const done = motion.matches
          ? total
          : Math.min(total, Math.floor((performance.now() - start) / 12));
        update(done);
        if (done < total) return requestAnimationFrame(tick);
        status.textContent = items('dt')
          .map((term, i) => term.textContent + ' ' + counters[i].textContent)
          .join(', ');
        button.removeAttribute('aria-disabled');
        labels[1].hidden = true;
        labels[2].hidden = false;
      }
      tick();
    };
  }
  if (find('#delay')) {
    const slider = find('#delay');
    slider.oninput = () => {
      const delay = slider.valueAsNumber;
      find('.range output').value = '+' + delay;
      find('.launch').value = String(8 + delay).padStart(2, '0');
      find('.timeline').style.setProperty('--delay', delay);
    };
    slider.oninput();
  }
  if (find('#copy')) {
    const copy = find('#copy');
    const days = items('.days button');
    const save = find('.pill');
    const headings = items('h3 span');
    function preview(saved = false) {
      const checked = days.filter((b) => b.getAttribute('aria-pressed') === 'true');
      save.disabled = saved || !checked.length || !copy.value.trim();
      headings[0].hidden = saved;
      headings[1].hidden = !saved;
      find('.feed p').textContent = copy.value;
      find('output').value = (saved ? '✓ ' : '') + checked.map((b) => b.textContent).join(' · ');
      find('.post').classList.toggle('saved', saved);
    }
    days.forEach(
      (b) =>
        (b.onclick = () => {
          b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
          preview();
        }),
    );
    copy.oninput = () => preview();
    save.onclick = () => preview(true);
    preview();
  }
  panel.hidden = false;
})();
