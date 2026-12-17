// Solly: o que a página faz além de mostrar o texto.
// 1. Ajustes de cor, letra e movimento   2. Perguntas, cena e mensagem do WhatsApp
// 3. Efeitos ao chegar em cada parte     4. Leitura em voz alta
// Sem este arquivo a página continua completa, com o botão do WhatsApp funcionando.
(function () {
  'use strict';

  var NUMERO = '5513978148177';
  var raiz = document.documentElement;

  function um(seletor, dentro) { return (dentro || document).querySelector(seletor); }
  function todos(seletor, dentro) { return Array.prototype.slice.call((dentro || document).querySelectorAll(seletor)); }
  function guardar(nome, valor) { try { localStorage.setItem('solly-' + nome, valor); } catch (erro) { /* navegação privada */ } }
  function guardado(nome) { try { return localStorage.getItem('solly-' + nome); } catch (erro) { return null; } }
  function temMovimento() { return raiz.dataset.movimento === 'ligado'; }

  var avisos = um('[data-avisos]');
  function avisar(texto) { avisos.textContent = texto; }

  /* ---------- 1. Ajustes ---------- */

  var botaoTema = um('[data-trocar-tema]');
  var rotuloTema = um('[data-tema-rotulo]');
  var ajustes = um('#ajustes');

  function pintarTema(tema) {
    raiz.dataset.tema = tema;
    rotuloTema.textContent = tema === 'escuro' ? 'Claro' : 'Escuro';
    todos('meta[name="theme-color"]').forEach(function (meta) { meta.content = tema === 'escuro' ? '#0F1836' : '#F6F4EF'; });
    var marcado = um('input[name="tema"][value="' + tema + '"]');
    if (marcado) marcado.checked = true;
  }

  // A cor nova abre em círculo a partir do ponto tocado
  function trocarTema(tema, origem) {
    if (tema === raiz.dataset.tema) return;
    if (!document.startViewTransition || !temMovimento()) { pintarTema(tema); return; }
    var caixa = origem.getBoundingClientRect();
    var x = caixa.left + caixa.width / 2;
    var y = caixa.top + caixa.height / 2;
    var raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(function () { pintarTema(tema); }).ready.then(function () {
      raiz.animate(
        { clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + raio + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 650, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(function () { /* a troca já aconteceu, só sem o efeito */ });
  }

  botaoTema.addEventListener('click', function () {
    var novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    guardar('tema', novo);
    trocarTema(novo, botaoTema);
    avisar(novo === 'escuro' ? 'Modo escuro ligado' : 'Modo claro ligado');
  });

  // Quem nunca escolheu acompanha o aparelho
  var aparelhoEscuro = matchMedia('(prefers-color-scheme: dark)');
  if (aparelhoEscuro.addEventListener) {
    aparelhoEscuro.addEventListener('change', function (evento) {
      if (!guardado('tema')) pintarTema(evento.matches ? 'escuro' : 'claro');
    });
  }

  var abrirAjustes = um('[data-abrir-ajustes]');
  if (ajustes.showModal) {
    abrirAjustes.addEventListener('click', function () {
      ['tema', 'letras', 'movimento'].forEach(function (nome) {
        um('input[name="' + nome + '"][value="' + raiz.dataset[nome] + '"]').checked = true;
      });
      ajustes.showModal();
      um('#t-ajustes').focus();
    });
    ajustes.addEventListener('change', function (evento) {
      var nome = evento.target.name;
      guardar(nome, evento.target.value);
      if (nome === 'tema') trocarTema(evento.target.value, evento.target);
      else raiz.dataset[nome] = evento.target.value;
      posicionarMarcador();
      evento.target.parentNode.scrollIntoView({ block: 'nearest', behavior: 'auto' }); // a letra maior empurra as opções
    });
    // Tocar fora também fecha
    ajustes.addEventListener('click', function (evento) { if (evento.target === ajustes) ajustes.close(); });
  } else {
    abrirAjustes.hidden = true;
  }

  /* ---------- 2. Perguntas, cena e mensagem ---------- */

  var escolha = um('[data-escolha]');
  var cena = um('[data-cena]');
  var andamento = um('[data-andamento]', escolha);
  var voltar = um('[data-voltar]', escolha);
  var passos = todos('[data-passo]', escolha);
  var respostas = {};
  var atual = 0;
  var espera = null;
  var acoes = [];
  var liberado = 0; // um clique duplo não responde a pergunta seguinte

  var LUGARES = { 'na poltrona': 'poltrona', 'na cama': 'cama', 'na cadeira de rodas': 'cadeira' };
  var VISTAS = {
    'Santos': 'Pela janela se vê um navio no porto de Santos.',
    'São Vicente': 'Pela janela se vê a ponte pênsil de São Vicente.',
    'Praia Grande': 'Pela janela se vê um guarda-sol na praia.'
  };

  function montarMensagem() {
    var texto = 'Olá, vim pelo site da Solly. Quero marcar ' + (respostas.servico || 'um atendimento');
    if (respostas.quem) texto += ' ' + respostas.quem;
    if (respostas.lugar) texto += ', ' + respostas.lugar;
    if (respostas.cidade) texto += ', em ' + respostas.cidade;
    return texto + '.';
  }

  function atualizarMensagem() {
    var mensagem = montarMensagem();
    todos('[data-enviar]').forEach(function (link) { link.href = 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(mensagem); });
    um('[data-mensagem]', escolha).textContent = mensagem;
    var cidade = um('[data-passo="cidade"] [aria-pressed="true"]', escolha);
    um('[data-taxa-aviso]', escolha).textContent = cidade ? cidade.dataset.taxa : '';
  }

  // Cada gesto da cena dura o tempo dele e depois some
  function gesto(nome, comeco, duracao, fazer) {
    acoes.push(setTimeout(function () {
      if (fazer) fazer();
      var lista = (cena.dataset.acao || '').split(' ').filter(Boolean);
      if (lista.indexOf(nome) < 0) cena.dataset.acao = lista.concat(nome).join(' ');
      acoes.push(setTimeout(function () {
        cena.dataset.acao = (cena.dataset.acao || '').split(' ').filter(function (item) { return item && item !== nome; }).join(' ');
      }, duracao));
    }, comeco));
  }

  function pararGestos() {
    acoes.forEach(clearTimeout);
    acoes = [];
    cena.dataset.acao = '';
  }

  function arrumarCena() {
    var corta = /corte/.test(respostas.servico || '');
    var apara = /barba/.test(respostas.servico || '');
    cena.dataset.cabelo = corta ? 'feito' : '';
    cena.dataset.barba = apara ? 'feita' : '';
    cena.dataset.ferramenta = apara ? 'maquina' : 'tesoura';
    cena.dataset.lugar = LUGARES[respostas.lugar] || 'poltrona';
    cena.dataset.cidade = respostas.cidade || '';
    var servico = corta && apara ? 'corta o cabelo e faz a barba' : apara ? 'faz a barba' : 'corta o cabelo';
    cena.setAttribute('aria-label', 'Ilustração: um barbeiro da Solly ' + servico + ' de uma pessoa idosa ' + (respostas.lugar || 'na poltrona') + '.' + (respostas.cidade ? ' ' + VISTAS[respostas.cidade] : ''));
  }

  // Mostra na cena o que acabou de ser escolhido e devolve quanto tempo isso leva
  function encenar(pergunta) {
    pararGestos();
    if (!temMovimento()) { arrumarCena(); return 0; }
    if (pergunta === 'quem') { gesto('piscar', 0, 500); return 650; }
    if (pergunta === 'servico') {
      var corta = /corte/.test(respostas.servico);
      var apara = /barba/.test(respostas.servico);
      cena.dataset.cabelo = '';
      cena.dataset.barba = '';
      cena.dataset.ferramenta = corta ? 'tesoura' : 'maquina';
      var tempo = corta ? 0 : 250;
      if (corta) {
        gesto('tesoura', 0, 1300);
        gesto('cabelo', 300, 1300, function () { cena.dataset.cabelo = 'feito'; });
        tempo = 950;
      }
      if (apara) {
        gesto('maquina', tempo, 1100, function () { cena.dataset.ferramenta = 'maquina'; });
        gesto('barba', tempo + 450, 1300, function () { cena.dataset.barba = 'feita'; });
        tempo += 900;
      }
      acoes.push(setTimeout(arrumarCena, tempo + 900));
      return tempo + 350;
    }
    arrumarCena();
    gesto(pergunta, 0, 1400);
    if (pergunta === 'lugar') {
      var simbolo = um('.simbolo--' + LUGARES[respostas.lugar]);
      simbolo.classList.remove('escolhido');
      void simbolo.getBoundingClientRect();
      simbolo.classList.add('escolhido');
    }
    return 950;
  }

  function mostrarPasso(indice, voltando) {
    atual = indice;
    liberado = Date.now() + 450;
    var fim = indice === passos.length - 1;
    passos.forEach(function (passo, i) {
      passo.hidden = i !== indice;
      passo.classList.toggle('volta', Boolean(voltando));
    });
    voltar.hidden = indice === 0;
    andamento.textContent = fim ? 'Tudo certo' : 'Pergunta ' + (indice + 1) + ' de ' + (passos.length - 1);
    if (passos[indice].dataset.passo === 'lugar') um('h2', passos[indice]).textContent = respostas.quem === 'para mim' ? 'Onde você fica melhor?' : 'Onde fica melhor?';
    if (fim) { cena.dataset.pronto = ''; if (temMovimento()) gesto('piscar', 350, 500); } else { delete cena.dataset.pronto; }
    var titulo = um('h2', passos[indice]);
    titulo.focus({ preventScroll: true });
    var caixa = escolha.getBoundingClientRect();
    if (caixa.top < 0 || caixa.bottom > innerHeight) escolha.scrollIntoView({ block: caixa.height > innerHeight ? 'start' : 'nearest' });
  }

  escolha.addEventListener('click', function (evento) {
    var opcao = evento.target.closest('.opcao');
    if (!opcao || Date.now() < liberado) return;
    var passo = opcao.closest('[data-passo]');
    todos('.opcao', passo).forEach(function (item) { item.setAttribute('aria-pressed', String(item === opcao)); });
    respostas[passo.dataset.passo] = opcao.dataset.valor;
    atualizarMensagem();
    posicionarMarcador();
    clearTimeout(espera);
    espera = setTimeout(function () { mostrarPasso(passos.indexOf(passo) + 1); }, encenar(passo.dataset.passo));
  });

  voltar.addEventListener('click', function () {
    clearTimeout(espera);
    pararGestos();
    arrumarCena();
    mostrarPasso(atual - 1, true);
  });

  // Os dois olham para onde está o dedo ou o mouse
  function olharPara(evento) {
    if (!temMovimento()) return;
    var caixa = cena.getBoundingClientRect();
    var x = (evento.clientX - caixa.left - caixa.width * 0.55) / innerWidth;
    var y = (evento.clientY - caixa.top - caixa.height * 0.35) / innerHeight;
    cena.style.setProperty('--olhar-x', Math.max(-1, Math.min(1, x * 2)) * 5 + 'px');
    cena.style.setProperty('--olhar-y', Math.max(-1, Math.min(1, y * 2)) * 4 + 'px');
  }
  var abertura = um('.abertura');
  abertura.addEventListener('pointermove', olharPara);
  abertura.addEventListener('pointerdown', olharPara);

  // Ao voltar do WhatsApp, o navegador pode ter guardado a página como estava
  window.addEventListener('pageshow', atualizarMensagem);
  atualizarMensagem();

  /* ---------- 3. Efeitos ao chegar em cada parte ---------- */

  var rota = um('[data-rota]');
  var marcador = document.createElement('span');
  marcador.className = 'marcador';
  marcador.setAttribute('aria-hidden', 'true');
  marcador.innerHTML = '<svg viewBox="512 258 358 290" focusable="false"><use href="#laco"/></svg>';
  rota.appendChild(marcador);

  // O coração começa em Santos e vai até a cidade escolhida
  function posicionarMarcador() {
    var cidade = rota.classList.contains('chegou') && respostas.cidade ? respostas.cidade : 'Santos';
    var parada = um('[data-cidade="' + cidade + '"]', rota);
    marcador.style.transform = 'translate(' + parada.offsetLeft + 'px,' + parada.offsetTop + 'px)';
  }

  if (window.ResizeObserver) new ResizeObserver(posicionarMarcador).observe(rota);
  posicionarMarcador();

  var barra = um('[data-barra]');
  var chegadas = todos('[data-chega]');

  if (window.IntersectionObserver) {
    var aoChegar = new IntersectionObserver(function (itens) {
      itens.forEach(function (item) {
        if (!item.isIntersecting) return;
        item.target.classList.add('chegou');
        aoChegar.unobserve(item.target);
        if (item.target === rota) posicionarMarcador();
      });
    }, { threshold: 0.3 });
    chegadas.forEach(function (item) { aoChegar.observe(item); });

    // A barra de baixo some quando já existe um botão do WhatsApp, ou a pergunta, na tela
    var visiveis = [];
    var daBarra = new IntersectionObserver(function (itens) {
      itens.forEach(function (item) {
        visiveis = visiveis.filter(function (alvo) { return alvo !== item.target; });
        if (item.isIntersecting) visiveis.push(item.target);
      });
      barra.classList.toggle('escondida', visiveis.length > 0);
    }, { threshold: 0.5 });
    todos('.botao[data-enviar]').filter(function (botao) { return !barra.contains(botao); }).concat(passos, um('.contatos')).forEach(function (alvo) { daBarra.observe(alvo); });
  } else {
    chegadas.forEach(function (item) { item.classList.add('chegou'); });
  }

  /* ---------- 4. Leitura em voz alta ---------- */

  var fala = window.speechSynthesis;
  var botaoOuvir = um('[data-ouvir]');
  var rotuloOuvir = um('[data-ouvir-rotulo]');
  var leitor = um('[data-leitor]');
  var botaoPausar = um('[data-pausar]');
  var voz = null;
  var enunciado = null; // fica guardado aqui para o Chrome não descartar a fala antes do fim
  var frases = [];
  var vez = 0;
  var lendo = false;

  function procurarVoz() {
    var vozes = fala.getVoices().filter(function (v) { return /^pt/i.test(v.lang); });
    voz = vozes.filter(function (v) { return /^pt[-_]br/i.test(v.lang); })[0] || vozes[0] || null;
    if (voz) botaoOuvir.hidden = false;
  }

  function separarFrases() {
    var lista = [];
    todos('h1, h2, h3, p, dt, dd, .contatos a, .horario', um('.pagina')).forEach(function (trecho) {
      if (trecho.closest('.escolha') || !trecho.getClientRects().length) return;
      var texto = (trecho.dataset.fala || trecho.textContent).replace(/\s+/g, ' ').replace(/R\$ (\d+)/g, '$1 reais').trim();
      (texto.match(/[^.!?]+[.!?]*/g) || []).forEach(function (frase) { if (/\w/.test(frase)) lista.push({ texto: frase.trim(), trecho: trecho }); });
    });
    return lista;
  }

  function marcar(trecho) {
    todos('.lendo').forEach(function (item) { if (item !== trecho) item.classList.remove('lendo'); });
    if (!trecho || trecho.classList.contains('lendo')) return;
    trecho.classList.add('lendo');
    trecho.scrollIntoView({ block: 'center', behavior: temMovimento() ? 'smooth' : 'auto' });
  }

  function lerProxima() {
    if (!lendo) return;
    if (vez >= frases.length) { pararLeitura(); return; }
    var frase = frases[vez];
    enunciado = new SpeechSynthesisUtterance(frase.texto);
    enunciado.voice = voz;
    enunciado.lang = voz.lang;
    enunciado.rate = 0.95;
    enunciado.onend = function () { if (lendo && frases[vez] === frase) { vez += 1; lerProxima(); } };
    enunciado.onerror = function (evento) { if (lendo && evento.error !== 'canceled' && evento.error !== 'interrupted') pararLeitura(); };
    marcar(frase.trecho);
    fala.speak(enunciado);
  }

  function comecarLeitura() {
    frases = separarFrases();
    vez = 0;
    lendo = true;
    raiz.classList.add('lendo-pagina');
    rotuloOuvir.textContent = 'Parar de ouvir';
    botaoPausar.textContent = 'Pausar';
    leitor.hidden = false;
    fala.cancel();
    lerProxima();
  }

  // Pausar cancela a fala e guarda a frase: funciona igual em todos os aparelhos
  function pausarLeitura() {
    lendo = !lendo;
    botaoPausar.textContent = lendo ? 'Pausar' : 'Continuar';
    if (lendo) lerProxima(); else fala.cancel();
  }

  function pararLeitura() {
    var focoNoLeitor = leitor.contains(document.activeElement);
    lendo = false;
    fala.cancel();
    marcar(null);
    leitor.hidden = true;
    raiz.classList.remove('lendo-pagina');
    rotuloOuvir.innerHTML = 'Ouvir<span class="so-leitor"> a página</span>';
    if (focoNoLeitor) botaoOuvir.focus();
  }

  if (fala && window.SpeechSynthesisUtterance) {
    procurarVoz();
    if (fala.addEventListener) fala.addEventListener('voiceschanged', procurarVoz); else fala.onvoiceschanged = procurarVoz;
    botaoOuvir.addEventListener('click', function () { if (leitor.hidden) comecarLeitura(); else pararLeitura(); });
    botaoPausar.addEventListener('click', pausarLeitura);
    um('[data-parar]').addEventListener('click', pararLeitura);
    document.addEventListener('keydown', function (evento) { if (evento.key === 'Escape' && !leitor.hidden && !ajustes.open) pararLeitura(); });
    window.addEventListener('pagehide', function () { fala.cancel(); });
  }

  pintarTema(raiz.dataset.tema);
})();
