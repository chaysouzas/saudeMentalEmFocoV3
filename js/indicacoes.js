fetch('data/conteudo.json')
  .then(r => r.json())
  .then(json => {
    if (!json.indicacoes) return;
    initSecao('livros', json.indicacoes.livros);
    initSecao('filmes', json.indicacoes.filmes);
  })
  .catch(() => console.warn('Não foi possível carregar conteudo.json'));

function initSecao(tipo, data) {
  if (!data) return;

  const secao    = document.getElementById(tipo);
  if (!secao) return;

  const pills    = secao.querySelectorAll('.emocao-btn');
  const vazio    = document.getElementById(tipo + 'Vazio');
  const card     = document.getElementById(tipo + 'Card');
  const imgEl    = document.getElementById(tipo + 'Img');
  const detalhe  = document.getElementById(tipo + 'Detalhe');
  const titulo   = document.getElementById(tipo + 'Titulo');
  const desc     = document.getElementById(tipo + 'Desc');
  const outraBtn = document.getElementById(tipo + 'Outra');

  let emocaoAtual = null;
  let usadas = {};

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      emocaoAtual = pill.dataset.emocao;
      if (!usadas[emocaoAtual]) usadas[emocaoAtual] = [];
      mostrar();
    });
  });

  outraBtn.addEventListener('click', mostrar);

  // Pré-seleciona "Bem" ao carregar
  const bemBtn = secao.querySelector('.emocao-btn[data-emocao="bem"]');
  if (bemBtn) {
    bemBtn.classList.add('is-active');
    emocaoAtual = 'bem';
    usadas['bem'] = [];
  }

  function mostrar() {
    if (!emocaoAtual) return;
    const pool = data[emocaoAtual];
    if (!pool || !pool.length) return;

    if (usadas[emocaoAtual].length >= pool.length) usadas[emocaoAtual] = [];
    const restantes = pool.filter((_, i) => !usadas[emocaoAtual].includes(i));
    const item = restantes[Math.floor(Math.random() * restantes.length)];
    usadas[emocaoAtual].push(pool.indexOf(item));

    imgEl.src = item.imagem;
    imgEl.alt = item.titulo;
    imgEl.style.opacity = '1';
    imgEl.onerror = () => { imgEl.style.opacity = '0'; };

    detalhe.textContent = item.autor || (item.ano ? item.ano : '');
    titulo.textContent  = item.titulo;
    desc.textContent    = item.descricao;

    card.dataset.emocao = emocaoAtual;
    vazio.hidden = true;
    card.hidden  = false;
  }

  mostrar();
}
