// Monta a mensagem do WhatsApp com as escolhas feitas na página.
// Todo link com data-enviar leva a mesma mensagem, inclusive o botão do topo.
(function () {
  var NUMERO = '5513978148177';

  var pedido = document.querySelector('.pedido');
  var enviar = document.querySelectorAll('[data-enviar]');
  var falada = pedido.querySelector('[data-falada]');
  var aviso = pedido.querySelector('[data-aviso]');
  var avisoInicial = aviso.textContent;

  function escolhida(campo) {
    return pedido.querySelector('input[name="' + campo + '"]:checked');
  }

  function atualizar(anunciar) {
    var servico = escolhida('servico');
    var lugar = escolhida('lugar');
    var cidade = escolhida('cidade');

    [['servico', servico], ['lugar', lugar], ['cidade', cidade]].forEach(function (par) {
      var lacuna = pedido.querySelector('.lacuna[data-campo="' + par[0] + '"]');
      var texto = par[1] ? par[1].value : '';
      if (lacuna.textContent === texto) return;
      lacuna.textContent = texto;
      lacuna.classList.toggle('cheia', Boolean(texto));
    });

    var onde = [];
    if (lugar) onde.push(lugar.value);
    if (cidade) onde.push('em ' + cidade.value);
    var mensagem = 'Olá, vim pelo site da Solly. Quero marcar ' + (servico ? servico.value : 'um atendimento');
    if (onde.length) mensagem += (servico ? ', ' : ' ') + onde.join(', ');
    mensagem += '.';

    enviar.forEach(function (link) {
      link.href = 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(mensagem);
    });
    aviso.textContent = cidade ? cidade.dataset.taxa : avisoInicial;
    if (anunciar) falada.textContent = 'Mensagem: ' + mensagem;
  }

  pedido.addEventListener('change', function () { atualizar(true); });
  window.addEventListener('pageshow', function () { atualizar(false); });
  atualizar(false);
})();
