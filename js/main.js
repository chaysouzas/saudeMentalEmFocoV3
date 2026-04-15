document.addEventListener('DOMContentLoaded', () => {

  // ── Elementos ──────────────────────────────────────────────────
  const wrap     = document.getElementById('scrollWrap');
  const slides   = document.querySelectorAll('.slide');
  const prevBtn  = document.getElementById('prevBtn');
  const nextBtn  = document.getElementById('nextBtn');
  const dotsEl   = document.getElementById('dots');

  const hamburger   = document.getElementById('hamburgerBtn');
  const sideMenu    = document.getElementById('sideMenu');
  const menuOverlay = document.getElementById('menuOverlay');
  const menuClose   = document.getElementById('menuClose');
  const menuItems   = document.querySelectorAll('.side-menu__item[data-goto]');

  let current     = 0;
  let isAnimating = false;
  const total     = slides.length;

  // ── Detecta modo ───────────────────────────────────────────────
  const isMobile = () => window.innerWidth < 700;

  // ── Dots ───────────────────────────────────────────────────────
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.classList.add('dot');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Ir para seção ${i + 1}`);
    if (i === 0) dot.classList.add('is-active');
    dot.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(dot);
  });

  function updateDots() {
    dotsEl.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === current);
    });
  }

  // ── Estado ativo no menu lateral ───────────────────────────────
  function updateNavLinks() {
    menuItems.forEach(item => {
      const idx = parseInt(item.dataset.goto);
      item.classList.toggle('is-active', idx === current);
    });
  }

  // ── Setas (só desktop) ─────────────────────────────────────────
  function updateArrows() {
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;
  }

  // ── Ir para seção ──────────────────────────────────────────────
  function goTo(index) {
    if (index < 0 || index >= total || isAnimating) return;
    isAnimating = true;
    current = index;

    if (isMobile()) {
      // Scroll vertical — considera o header fixo
      const headerH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h')) || 68;
      const top = slides[index].getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top, behavior: 'smooth' });
    } else {
      // Scroll horizontal no container
      slides[index].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }

    updateDots();
    updateNavLinks();
    updateArrows();
    setTimeout(() => { isAnimating = false; }, 700);
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // ── Detectar seção — desktop (scroll horizontal) ───────────────
  wrap.addEventListener('scroll', () => {
    if (isMobile()) return;
    requestAnimationFrame(() => {
      const wrapLeft = wrap.getBoundingClientRect().left;
      let closest = 0, minDist = Infinity;
      slides.forEach((slide, i) => {
        const dist = Math.abs(slide.getBoundingClientRect().left - wrapLeft);
        if (dist < minDist) { minDist = dist; closest = i; }
      });
      if (closest !== current) {
        current = closest;
        updateDots();
        updateNavLinks();
        updateArrows();
      }
    });
  }, { passive: true });

  // ── Detectar seção — mobile (scroll vertical) ──────────────────
  window.addEventListener('scroll', () => {
    if (!isMobile()) return;
    requestAnimationFrame(() => {
      const headerH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h')) || 68;
      const midY = window.scrollY + headerH + (window.innerHeight - headerH) / 2;
      slides.forEach((slide, i) => {
        const top    = slide.offsetTop;
        const bottom = top + slide.offsetHeight;
        if (midY >= top && midY < bottom && i !== current) {
          current = i;
          updateNavLinks();
        }
      });
    });
  }, { passive: true });

  // ── Teclado (só desktop) ───────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (isMobile()) return;
    if (sideMenu.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft')  goTo(current - 1);
  });

  // ── Swipe touch (só desktop / tablet horizontal) ───────────────
  let touchX = 0, touchY = 0;
  wrap.addEventListener('touchstart', e => {
    touchX = e.changedTouches[0].screenX;
    touchY = e.changedTouches[0].screenY;
  }, { passive: true });
  wrap.addEventListener('touchend', e => {
    if (isMobile()) return;
    const dx = touchX - e.changedTouches[0].screenX;
    const dy = Math.abs(touchY - e.changedTouches[0].screenY);
    if (Math.abs(dx) > 50 && Math.abs(dx) > dy) {
      dx > 0 ? goTo(current + 1) : goTo(current - 1);
    }
  }, { passive: true });

  // ── CTAs com data-goto ─────────────────────────────────────────
  document.querySelectorAll('[data-goto]:not(.side-menu__item)').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      goTo(parseInt(el.dataset.goto));
    });
  });

  // ── Menu lateral ───────────────────────────────────────────────
  menuItems.forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      goTo(parseInt(item.dataset.goto));
      closeMenu();
    });
  });

  function openMenu() {
    sideMenu.classList.add('is-open');
    menuOverlay.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    sideMenu.removeAttribute('aria-hidden');
    menuClose.focus();
  }

  function closeMenu() {
    sideMenu.classList.remove('is-open');
    menuOverlay.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    sideMenu.setAttribute('aria-hidden', 'true');
    hamburger.focus();
  }

  hamburger.addEventListener('click', () => {
    sideMenu.classList.contains('is-open') ? closeMenu() : openMenu();
  });
  menuClose.addEventListener('click', closeMenu);
  menuOverlay.addEventListener('click', closeMenu);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sideMenu.classList.contains('is-open')) closeMenu();
  });

  // ── Doses de Bem-estar + Afirmações — dados via JSON ─────────────
  fetch('data/conteudo.json')
    .then(r => r.json())
    .then(json => {
      initDoses(json.doses);
      initAfirmacoes(json.afirmacoes);
    })
    .catch(() => {
      console.warn('Não foi possível carregar conteudo.json');
    });

  function initDoses(DICAS) {
    if (!DICAS) return;

    let temaAtual  = 'ansiedade';
    let dicasUsadas = [];

    const pillButtons       = document.querySelectorAll('.dica-pill');
    const temaLabel         = document.getElementById('temaAtualLabel');
    const dicaVazio         = document.getElementById('dicaVazio');
    const dicaConteudo      = document.getElementById('dicaConteudo');
    const dicaTitulo        = document.getElementById('dicaTitulo');
    const dicaDesc          = document.getElementById('dicaDesc');
    const dicaPraticaLabel  = document.getElementById('dicaPraticaLabel');
    const dicaPraticaTexto  = document.getElementById('dicaPraticaTexto');
    const btnExplorar       = document.getElementById('dicaExplorar');
    const btnOutra          = document.getElementById('dicaOutra');
    const btnCopiar         = document.getElementById('dicaCopiar');

    if (pillButtons.length) {
      pillButtons.forEach(pill => {
        pill.addEventListener('click', () => {
          pillButtons.forEach(p => p.classList.remove('is-active'));
          pill.classList.add('is-active');
          temaAtual = pill.dataset.tema;
          dicasUsadas = [];
          if (temaLabel) temaLabel.textContent = pill.textContent.toLowerCase();
          // Volta ao estado vazio ao trocar tema
          dicaVazio.hidden    = false;
          dicaConteudo.hidden = true;
          btnOutra.hidden     = true;
        });
      });

      function mostrarDica() {
        const pool = DICAS[temaAtual];
        // Reinicia quando todas foram mostradas
        if (dicasUsadas.length >= pool.length) dicasUsadas = [];
        const restantes = pool.filter((_, i) => !dicasUsadas.includes(i));
        const idx = pool.indexOf(restantes[Math.floor(Math.random() * restantes.length)]);
        dicasUsadas.push(idx);
        const dica = pool[idx];

        dicaTitulo.textContent       = dica.titulo;
        dicaDesc.textContent         = dica.desc;
        dicaPraticaLabel.textContent = dica.tipo;
        dicaPraticaTexto.textContent = dica.pratica;

        dicaVazio.hidden    = true;
        dicaConteudo.hidden = false;
        btnOutra.hidden     = false;
      }

      btnExplorar.addEventListener('click', mostrarDica);
      btnOutra.addEventListener('click', mostrarDica);

      if (btnCopiar) {
        btnCopiar.addEventListener('click', () => {
          const texto = `${dicaTitulo.textContent}\n\n${dicaDesc.textContent}\n\n${dicaPraticaLabel.textContent}:\n${dicaPraticaTexto.textContent}`;
          navigator.clipboard.writeText(texto).then(() => {
            const span = btnCopiar.querySelector('span');
            span.textContent = 'Copiado!';
            setTimeout(() => { span.textContent = 'Copiar'; }, 2000);
          });
        });
      }
    }
  }

  // ── Afirmações ────────────────────────────────────────────────
  function initAfirmacoes(data) {
    if (!data) return;

    const emocaoBtns       = document.querySelectorAll('.emocao-btn');
    const afirmVazio       = document.getElementById('afirmVazio');
    const afirmConteudo    = document.getElementById('afirmConteudo');
    const afirmEmocaoLabel = document.getElementById('afirmEmocaoLabel');
    const afirmTexto       = document.getElementById('afirmTexto');
    const btnGerar         = document.getElementById('afirmGerar');

    let emocaoAtual  = null;
    let afirmsUsadas = {};

    if (emocaoBtns.length) {
      emocaoBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          emocaoBtns.forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          emocaoAtual = btn.dataset.emocao;
          btnGerar.disabled = false;
          // Reseta exibição ao trocar emoção
          afirmVazio.hidden    = false;
          afirmConteudo.hidden = true;
        });
      });

      btnGerar.addEventListener('click', () => {
        if (!emocaoAtual) return;
        const pool = data[emocaoAtual];
        if (!afirmsUsadas[emocaoAtual]) afirmsUsadas[emocaoAtual] = [];
        if (afirmsUsadas[emocaoAtual].length >= pool.length) afirmsUsadas[emocaoAtual] = [];
        const restantes = pool.filter((_, i) => !afirmsUsadas[emocaoAtual].includes(i));
        const idx = pool.indexOf(restantes[Math.floor(Math.random() * restantes.length)]);
        afirmsUsadas[emocaoAtual].push(idx);

        const labelMap = {
          ansioso: 'Ansioso(a)', triste: 'Triste', sobrecarregado: 'Sobrecarregado(a)',
          bem: 'Bem', energizado: 'Energizado(a)', confuso: 'Confuso(a)',
        };
        afirmEmocaoLabel.textContent = labelMap[emocaoAtual];
        afirmTexto.textContent = pool[idx].frase;

        afirmVazio.hidden    = true;
        afirmConteudo.hidden = false;
      });
    }
  }

  // ── Formulário de Contato ─────────────────────────────────────
  const contatoForm   = document.getElementById('contatoForm');
  const checkPsico    = document.getElementById('checkPsicologo');
  const campoCRP      = document.getElementById('campoCRP');
  const inputCRP      = document.getElementById('contatoCRP');
  const btnEnviar     = document.getElementById('btnEnviar');
  const formFeedback  = document.getElementById('formFeedback');

  // Exibe/oculta campo CRP conforme checkbox
  if (checkPsico) {
    checkPsico.addEventListener('change', () => {
      campoCRP.hidden = !checkPsico.checked;
      if (!checkPsico.checked) {
        inputCRP.value = '';
        inputCRP.removeAttribute('required');
        ocultarErro('erroCRP');
      } else {
        inputCRP.setAttribute('required', '');
        inputCRP.focus();
      }
    });
  }

  // Sanitiza string: remove tags HTML e trim
  function sanitize(str) {
    return str
      .trim()
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Valida e-mail com regex simples
  function emailValido(email) {
    return /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email);
  }

  // Valida CRP no formato NN/NNNNN
  function crpValido(crp) {
    return /^\d{2}\/\d{4,6}$/.test(crp.trim());
  }

  function mostrarErro(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.previousElementSibling && el.previousElementSibling.classList.add('is-invalid');
  }

  function ocultarErro(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    el.textContent = '';
    el.previousElementSibling && el.previousElementSibling.classList.remove('is-invalid');
  }

  function mostrarFeedback(msg, tipo) {
    formFeedback.textContent = msg;
    formFeedback.className = 'form-feedback form-feedback--' + tipo;
    formFeedback.hidden = false;
  }

  function validarFormulario(dados) {
    let ok = true;

    ocultarErro('erroNome');
    ocultarErro('erroEmail');
    ocultarErro('erroCRP');
    ocultarErro('erroMensagem');

    if (!dados.nome || dados.nome.length < 2) {
      mostrarErro('erroNome', 'Por favor, informe seu nome (mínimo 2 caracteres).');
      ok = false;
    }

    if (!dados.email || !emailValido(dados.email)) {
      mostrarErro('erroEmail', 'Informe um e-mail válido.');
      ok = false;
    }

    if (checkPsico && checkPsico.checked) {
      if (!dados.crp || !crpValido(dados.crp)) {
        mostrarErro('erroCRP', 'Informe o CRP no formato NN/NNNNN (ex: 06/12345).');
        ok = false;
      }
    }

    if (!dados.mensagem || dados.mensagem.length < 10) {
      mostrarErro('erroMensagem', 'Por favor, escreva uma mensagem (mínimo 10 caracteres).');
      ok = false;
    }

    return ok;
  }

  if (contatoForm) {
    contatoForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Honeypot: se preenchido, é bot — rejeita silenciosamente
      const honeypot = contatoForm.querySelector('#_gotcha');
      if (honeypot && honeypot.value !== '') return;

      const dados = {
        nome:      sanitize(document.getElementById('contatoNome').value),
        email:     sanitize(document.getElementById('contatoEmail').value),
        crp:       checkPsico && checkPsico.checked ? sanitize(inputCRP.value) : '',
        mensagem:  sanitize(document.getElementById('contatoMensagem').value),
        psicologo: checkPsico ? checkPsico.checked : false,
      };

      if (!validarFormulario(dados)) return;

      // Envia via Formspree (sem backend, sem expor email no front-end)
      btnEnviar.disabled = true;
      btnEnviar.textContent = 'Enviando…';
      formFeedback.hidden = true;

      try {
        const res = await fetch('https://formspree.io/f/meepvvqr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            nome:      dados.nome,
            email:     dados.email,
            crp:       dados.psicologo ? dados.crp : '(não aplicável)',
            mensagem:  dados.mensagem,
            _subject:  dados.psicologo
              ? `[Saúde Mental Em Foco] Contribuição de psicólogo(a) — ${dados.nome}`
              : `[Saúde Mental Em Foco] Mensagem de ${dados.nome}`,
          }),
        });

        if (res.ok) {
          mostrarFeedback('Mensagem enviada! Obrigada pelo contato.', 'ok');
          contatoForm.reset();
          campoCRP.hidden = true;
        } else {
          const json = await res.json().catch(() => ({}));
          const msg = json.errors ? json.errors.map(err => err.message).join(' ') : 'Erro ao enviar. Tente novamente.';
          mostrarFeedback(msg, 'erro');
        }
      } catch {
        mostrarFeedback('Erro de conexão. Verifique sua internet e tente novamente.', 'erro');
      } finally {
        btnEnviar.disabled = false;
        btnEnviar.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9l20-7z"/></svg> Enviar mensagem`;
      }
    });
  }

  // ── Acordeão ───────────────────────────────────────────────────
  document.querySelectorAll('.acord__header').forEach(header => {
    header.addEventListener('click', () => {
      const item   = header.closest('.acord__item');
      const isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      header.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // ── Init ───────────────────────────────────────────────────────
  updateDots();
  updateNavLinks();
  updateArrows();

});
