/* Farol de Areia: a pagina falha e desliga como TV de tubo, depois abre o link.
   Uso: <a href="pc.html#kerosene" data-tubo>...</a> */
(function () {
  var SVG = 'http://www.w3.org/2000/svg', rodando = false, limpar = null;
  function el(n, a) { var e = document.createElementNS(SVG, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function apagar(fim) {
    if (rodando) return; rodando = true;
    var h = document.documentElement, b = document.body, y = window.scrollY, r = b.getBoundingClientRect();
    var h0 = h.getAttribute('style'), b0 = b.getAttribute('style');
    // filtro: ondas horizontais + separacao de cores
    var svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true' }); svg.style.position = 'absolute';
    var f = el('filter', { id: 'tubo-falha', x: '-5%', y: '0', width: '110%', height: '100%', 'color-interpolation-filters': 'sRGB' });
    var tu = el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.0001 0.02', numOctaves: 2, seed: 4, result: 'n' });
    var dm = el('feDisplacementMap', { 'in': 'SourceGraphic', in2: 'n', scale: 0, xChannelSelector: 'R', yChannelSelector: 'A', result: 'd' });
    var cr = el('feColorMatrix', { 'in': 'd', values: '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', result: 'r' });
    var cg = el('feColorMatrix', { 'in': 'd', values: '0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0', result: 'g' });
    var of = el('feOffset', { 'in': 'r', dx: 0, dy: 0, result: 'ro' });
    var bl = el('feBlend', { 'in': 'ro', in2: 'g', mode: 'screen' });
    [tu, dm, cr, cg, of, bl].forEach(function (x) { f.appendChild(x); }); svg.appendChild(f); h.appendChild(svg);
    var cor = getComputedStyle(b).backgroundColor;
    if (cor === 'rgba(0, 0, 0, 0)') cor = getComputedStyle(h).backgroundColor;
    if (cor === 'rgba(0, 0, 0, 0)') cor = '#fff';
    var linhas = document.createElement('div');
    linhas.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;opacity:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.38) 0 2px,transparent 2px 4px)';
    h.appendChild(linhas);
    // congela a pagina no tamanho da janela, para o filtro nao pesar
    h.style.cssText += ';overflow:hidden!important;background:#000!important;scroll-behavior:auto!important';
    b.style.cssText += ';position:fixed!important;top:0!important;left:' + r.left + 'px!important;width:' + r.width + 'px!important;height:100vh!important;min-height:0!important;margin:0!important;overflow:hidden!important;scroll-behavior:auto!important;background-color:' + cor + ';transform-origin:50% 50%';
    b.scrollTop = y;
    limpar = function () {
      svg.remove(); linhas.remove();
      h0 === null ? h.removeAttribute('style') : h.setAttribute('style', h0);
      b0 === null ? b.removeAttribute('style') : b.setAttribute('style', b0);
      window.scrollTo(0, y); rodando = false; limpar = null;
    };
    var t0 = performance.now(), FALHA = 1300, TUBO = 520, PAUSA = 450, passo = -1;
    (function quadro(t) {
      var d = Math.max(0, t - t0);
      if (d < FALHA) {
        var k = d / FALHA, forca = k * k, p = Math.floor(d / 70);
        if (p !== passo) { // troca aos trancos, como sinal ruim
          passo = p; tu.setAttribute('seed', p + 1);
          var pico = p % 5 === 3 ? 2.2 : 1;
          dm.setAttribute('scale', (6 + 110 * forca) * pico);
          of.setAttribute('dx', (2 + 12 * forca) * (p % 2 ? 1 : -1));
          b.style.filter = 'url(#tubo-falha)';
          b.style.transform = 'translateY(' + (p % 7 === 5 ? 14 * k : 0) + 'px) skewX(' + ((p % 3) - 1) * forca * 1.6 + 'deg)';
        }
        linhas.style.opacity = Math.min(1, k * 1.6);
      } else if (d < FALHA + TUBO) {
        var q = (d - FALHA) / TUBO, v = Math.min(1, q / .55), u = Math.max(0, (q - .55) / .45);
        v = 1 - Math.pow(1 - v, 3); u = u * u;
        linhas.style.opacity = 0;
        b.style.filter = 'brightness(' + (1 + v * 1.2) + ') saturate(' + (1 - v * .8) + ')';
        b.style.boxShadow = '0 0 60px 20px rgba(200,230,255,.5)';
        b.style.transform = 'scale(' + (1 - u * .998) + ',' + Math.max(.004, 1 - v) + ')';
      } else { b.style.visibility = 'hidden'; b.style.setProperty('visibility', 'hidden', 'important'); setTimeout(fim, PAUSA); return; }
      requestAnimationFrame(quadro);
    })(t0);
  }
  window.tuboApagar = apagar;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-tubo]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // quem pede menos movimento vai direto
    e.preventDefault();
    apagar(function () { (window.tuboDestino || function (u) { location.href = u; })(a.href); });
  });
  addEventListener('pageshow', function (e) { if (e.persisted && limpar) limpar(); }); // botao voltar
})();
