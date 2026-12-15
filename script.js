'use strict';
const linkArrow = '<svg class="link-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 13 3M4 3h9v9"/></svg>';
const el = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = input => { const value = String(input ?? '').trim(); if (!value) return ''; if (/^(https?:\/\/|mailto:)/i.test(value) || (/^(assets\/|projects\/|#)/.test(value) && !value.includes('..'))) return esc(value); return ''; };
const tags = list => (list || []).map(t => `<span class="tag">${esc(t)}</span>`).join('');
function heading(data) { return `<span class="eyebrow">${esc(data.eyebrow)}</span><h2>${esc(data.title)}</h2>${data.intro ? `<p>${esc(data.intro)}</p>` : ''}`; }
function addMotion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !window.IntersectionObserver) return;
  const active = new Set();
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (reduced.matches) continue;
      if (!target.matches('.metric strong')) {
        const animation = target.animate([
          {opacity: .55, transform: 'translateY(12px)'},
          {opacity: 1, transform: 'translateY(0)'}
        ], {duration: 420, easing: 'ease-out'});
        active.add(animation);
        animation.onfinish = () => active.delete(animation);
        continue;
      }
      const label = target.textContent;
      if (!/^[0-9,]+$/.test(label)) continue;
      const total = Number(label.replaceAll(',', ''));
      const counter = document.createElement('span');
      counter.setAttribute('aria-hidden', 'true');
      target.classList.add('counting');
      target.append(counter);
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, Math.max(0, (now - start) / 950));
        if (t === 1 || reduced.matches) {
          counter.remove();
          target.classList.remove('counting');
          return;
        }
        counter.textContent = Math.round(total * (1 - (1-t)**3)).toLocaleString('en-US');
        requestAnimationFrame(tick);
      }
      tick(start);
    }
  }, {threshold: .08});
  document.querySelectorAll('.metric strong, .section-heading, .skill-group, #steps, .about-right, .contact-panel')
    .forEach(node => reveal.observe(node));
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    reveal.disconnect();
    active.forEach(animation => animation.cancel());
    active.clear();
  });
}

function render(d) {
  document.title = `${d.site.name} | Data Analytics & Automation`;
  el('site-nav').innerHTML = (d.navigation || []).map(n => `<a href="#${esc(n.id)}">${esc(n.label)}</a>`).join('');
  const h = d.hero;
  const resume = url(d.contact?.resume);
  const resumeButton = resume ? `<a class="btn btn-secondary" href="${resume}" download>${esc(h.secondaryButton)} <span aria-hidden="true">↓</span></a>` : `<span class="btn btn-secondary btn-disabled" title="Resume download will activate when the CV file is added" aria-disabled="true">${esc(h.secondaryButton)} <span aria-hidden="true">↓</span></span>`;
  el('hero-copy').innerHTML = `<div class="eyebrow">${esc(h.eyebrow)}</div><h1>${h.greeting ? `<span class="hero-greeting">${esc(h.greeting)}</span>` : ''}${esc(h.name)}</h1><div class="hero-title">${esc(h.title)}</div>${h.description ? `<p class="hero-description">${esc(h.description)}</p>` : ''}<div class="hero-actions"><a class="btn btn-primary" href="#projects">${esc(h.primaryButton)} <span aria-hidden="true">${linkArrow}</span></a>${resumeButton}</div><a class="hero-tertiary" href="#contact">${esc(h.tertiaryButton || "Let's Connect")} <span aria-hidden="true">→</span></a><div class="hero-caption">${esc(d.site.availability)}</div>`;
  el('hero-visual').innerHTML = `<div class="portrait-outline"></div><div class="portrait-box"><img src="${url(h.image)}" alt="${esc(h.imageAlt)}" fetchpriority="high" decoding="async" /></div><div class="photo-badge"><span class="symbol">✦</span><strong>${esc(h.tagline)}</strong><small>Data • Insight • Impact</small></div>`;
  el('metrics').innerHTML = (d.metrics || []).map(m => `<div class="metric"><strong>${esc(m.value)}</strong><span>${esc(m.label)}</span></div>`).join('');
  el('expertise-heading').innerHTML = heading(d.expertise);
  el('expertise-cards').innerHTML = (d.expertise.cards || []).map(c => `<article class="card"><div class="card-icon" aria-hidden="true">${esc(c.icon)}</div><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p><div class="tags">${tags(c.tags)}</div></article>`).join('');
  el('tools-heading').innerHTML = heading(d.tools);
  
  // Local brand assets, including Simple Icons v14 (CC0).
  const icons = {
    'Microsoft Excel':'excel.png', 'Power BI':'Microsoft Power BI.png',
    Tableau:'tableau.png', 'IBM SPSS':'IBM.png', MySQL:'MySQL.png',
    Python:'python.svg', pandas:'pandas.svg', SQLite:'sqlite.svg',
    'Google Sheets':'googlesheets.svg', 'Google Apps Script':'googleappsscript.svg'
  };
  function mark(name) {
    const file = Object.hasOwn(icons, name) ? icons[name] : '';
    const symbols = {'Beautiful Soup':'BS', Requests:'GET', 'CSV & JSON':'{}', 'Power Query':'PQ'};
    return file ? `<img class="mark" alt="" src="assets/icons/${file}">` :
      `<b class="mark" aria-hidden="true">${esc(symbols[name] || name.slice(0,2))}</b>`;
  }
  const groups = Object.entries(d.tools.groups || {});
  const tools = d.tools.items || [];
  const extras = tools.filter(name => !groups.some(([,g]) => Object.hasOwn(g,name)));
  if (extras.length) groups.push(['Other tools', Object.fromEntries(extras.map(t=>[t,'']))]);
  el('tool-cloud').innerHTML = groups.map(([title, entries]) => {
    const rows = Object.entries(entries).filter(([name]) => tools.includes(name));
    return rows.length ? `<article class="skill-group"><h3>${esc(title)}</h3>
      ${rows.map(([name,note])=>`<div class="skill-row">${mark(name)}<div><strong>${esc(name)}</strong><small>${esc(note)}</small></div></div>`).join('')}</article>` : '';
  }).join('');

  if (d.services) {
    el('services-heading').innerHTML = heading(d.services);
    el('services-grid').innerHTML = d.services.items.map(item => {
      const project = d.projects.items.find(p=>p.link && p.link===item.link);
      return `<article class="service-card"><div class="service-icon" aria-hidden="true">${esc(item.icon)}</div>
        <h3>${esc(item.title)}</h3><p>${esc(item.description)}</p>
        <div class="tags">${tags(item.tags)}</div>
        <a href="${url(item.link)||'#contact'}" aria-label="${esc(project ? 'View ' + project.title : 'Discuss ' + item.title)}">${project?'View related project':'Discuss your research'} →</a></article>`;
    }).join('');
  }
  el('projects-heading').innerHTML = heading(d.projects);
  const projects = d.projects.items || [];
  const topics = [...new Set(projects.flatMap(p=>p.filters || []))].sort();
  el('filters').innerHTML = ['All projects', ...topics].map((topic,i)=>
    `<button type="button" aria-controls="project-grid" aria-pressed="${!i}">${esc(topic)}</button>`).join('');
  el('project-grid').innerHTML = projects.map(p => {
    const labels = (p.tags || []).map(t=>{
      const key = ({Excel:'Microsoft Excel','Apps Script':'Google Apps Script',Pandas:'pandas'})[t] || t;
      return `<span class="tag">${Object.hasOwn(icons,key)?mark(key):''}${esc(t)}</span>`;
    }).join('');
    return `<article class="project">
      <div class="project-visual">${url(p.image)?`<img loading="lazy" decoding="async" src="${url(p.image)}" alt="${esc(p.title)} preview">`:''}</div>
      <div class="project-body"><div class="project-category">${esc(p.category)}</div>
        <h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="tags">${labels}</div>
        <div class="project-actions">
          ${url(p.link)?`<a class="project-button" href="${url(p.link)}">View case study ${linkArrow}</a>`:''}
          ${url(p.download)?`<a href="${url(p.download)}" download aria-label="Download ${esc(p.title)} ZIP">Download ZIP ↓</a>`:''}
        </div>
      </div></article>`;
  }).join('');
  const buttons = [...el('filters').children];
  function filterProjects(index) {
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    let count=0;
    projects.forEach((p,i)=>{
      const visible = !index || p.filters?.includes(topics[index-1]);
      el('project-grid').children[i].hidden = !visible;
      if(visible) count++;
    });
    el('result-count').textContent = count + (count===1?' project':' projects');
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>filterProjects(i)));
  filterProjects(0);
  if (d.workflow) {
    el('workflow-heading').innerHTML = heading(d.workflow);
    el('steps').innerHTML = d.workflow.steps.map(s=>`<li><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></li>`).join('');
  } else el('workflow').hidden = true;

  const a = d.about;
  el('about-content').innerHTML = `<span class="eyebrow">${esc(a.eyebrow)}</span><h2>${esc(a.title)}</h2>${(a.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join('')}<div class="check-grid">${(a.highlights || []).map(t => `<div class="check">${esc(t)}</div>`).join('')}</div>`;
  el('cert-heading').innerHTML = heading(d.certifications);
  el('cert-list').innerHTML = (d.certifications.items || []).map(c => {
    const item = typeof c === 'string' ? {title:c,issuer:'',image:'',link:''} : c;
    const preview = url(item.image) ? `<img src="${url(item.image)}" alt="Certificate preview: ${esc(item.title)}" loading="lazy" decoding="async" />` : `<div class="cert-preview-fallback" aria-hidden="true"><span>✦</span><span>Certificate</span></div>`;
    const action = url(item.link) ? `<a class="cert-action" href="${url(item.link)}" target="_blank" rel="noopener noreferrer">View Certificate ${linkArrow}</a>` : `<span class="cert-action cert-action-disabled" aria-disabled="true" title="Certificate file has not been added">Certificate coming soon</span>`;
    return `<article class="cert-card"><div class="cert-preview">${preview}</div><div class="cert-card-body"><span class="cert-label">PROFESSIONAL CERTIFICATION</span><h3>${esc(item.title)}</h3><p>Issued by ${esc(item.issuer || 'Issuing organization not specified')}</p>${action}</div></article>`;
  }).join('');
  const c = d.contact;
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(c.email || '').trim()) ? String(c.email).trim() : '';
  const contactLinks = [
    ['Email Me', email ? `mailto:${email}` : ''],
    ['LinkedIn', c.linkedin],
    ['GitHub', c.github],
    ['Upwork', c.upwork]
  ].filter(([, destination]) => url(destination));
  // Only allow Formspree HTTPS endpoints. Never publish a fake working contact form.
  const formEndpoint = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(String(c.formEndpoint || '').trim()) ? String(c.formEndpoint).trim() : '';
  const formHtml = `<div class="contact-form-card"><h3>Send a Message</h3><p class="form-intro">Tell me a little about your project or inquiry.</p><form id="inquiry-form" ${formEndpoint ? `action="${esc(formEndpoint)}"` : ''} method="POST">
    <label for="inquiry-name">Your name</label><input id="inquiry-name" name="name" autocomplete="name" required maxlength="120" placeholder="Your name" />
    <label for="inquiry-email">Email address</label><input id="inquiry-email" type="email" name="email" autocomplete="email" required maxlength="200" placeholder="you@example.com" />
    <label for="inquiry-message">Your message</label><textarea id="inquiry-message" name="message" rows="5" required maxlength="5000" placeholder="How can I help?"></textarea>
    <button class="btn btn-primary" type="submit" ${formEndpoint ? '' : 'disabled aria-disabled="true"'}>Send Message ${linkArrow}</button>
    <p id="form-status" class="form-status" role="status" aria-live="polite">${formEndpoint ? 'Your message will be sent securely through the form provider.' : 'The contact form is being set up. Please use the available links to connect.'}</p>
  </form></div>`;
  el('contact-content').innerHTML = `<div class="contact-details"><span class="eyebrow">${esc(c.eyebrow)}</span><h2>${esc(c.title)}</h2><p>${esc(c.description)}</p><div class="contact-links">${contactLinks.map(([label, link]) => `<a href="${url(link)}" ${link.startsWith('mailto:') ? '' : 'target="_blank" rel="noopener noreferrer"'}>${esc(label)} <span aria-hidden="true">${linkArrow}</span></a>`).join('')}</div></div>${formHtml}`;
  if (formEndpoint) {
    el('inquiry-form').addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const button = form.querySelector('button[type="submit"]');
      const status = el('form-status');
      button.disabled = true; status.textContent = 'Sending your message…';
      try {
        const response = await fetch(formEndpoint, {method:'POST', body:new FormData(form), headers:{'Accept':'application/json'}});
        if (!response.ok) throw new Error('Your message could not be sent. Please try again.');
        form.reset(); status.textContent = 'Thank you! Your message has been sent.';
      } catch (error) {
        status.textContent = 'Sending failed. Please try again or use another contact link.';
      } finally {button.disabled = false;}
    });
  }
  addMotion();
  el('footer-text').textContent = d.site.footer;
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => { el('site-nav').classList.remove('is-open'); document.querySelector('.menu-toggle').setAttribute('aria-expanded','false'); }));
}
// Keep the pre-rendered portfolio available while the CMS content is requested.
// Revalidate cached content instead of forcing a full download on every visit.
async function loadContent() {
  const status = el('content-status');
  const retry = el('retry-content');
  const message = el('content-message');
  retry.disabled = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch('content.json', {cache:'no-cache', signal:controller.signal});
    if (!response.ok) throw new Error('Content request failed: ' + response.status);
    const content = await response.json();
    if (!content.site || !content.hero || !content.tools || !Array.isArray(content.projects?.items) || !content.contact) {
      throw new Error('Portfolio content is incomplete');
    }
    render(content);
    status.hidden = true;
  } catch (error) {
    console.warn('Portfolio content refresh failed:', error);
    message.textContent = 'The latest portfolio details could not be refreshed. The saved version is still available.';
    status.hidden = false;
  } finally {
    clearTimeout(timeout);
    retry.disabled = false;
  }
}
el('retry-content').addEventListener('click', () => {
  el('content-message').textContent = 'Refreshing portfolio…';
  loadContent();
});
loadContent();
document.querySelector('.menu-toggle').addEventListener('click', e => {const n = el('site-nav'); const open = n.classList.toggle('is-open');e.currentTarget.setAttribute('aria-expanded',String(open));});
