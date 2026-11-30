/*!
 * Sunqu · idiomas de la web estática (GitHub Pages)
 * ─────────────────────────────────────────────────────────────────────────────
 * Las páginas en español están en la raíz (/, /descubre.html…) y cada idioma en su carpeta (/en/, /pt/…), generadas
 * por tools/idiomas-estaticos.py. Este archivo arma window.SUNQU_I18N a partir de la URL: el idioma de la página,
 * la misma página en cada idioma (selector) y los textos de js/ traducidos (window.SUNQU_I18N_DIC, que la página
 * generada define antes de cargar este archivo). Con el servidor PHP, window.SUNQU_I18N ya viene definido y esto
 * no hace nada.
 *
 * Idioma automático, solo en la portada en español (/): una URL con idioma (/en/…) o cualquier otra página siempre
 * se respeta. Orden:
 *   1. la preferencia guardada (cookie sunqu_language, la escribe el selector de idioma);
 *   2. el idioma del navegador, si la web lo tiene (o uno que se entiende con él: catalán → español, bielorruso → ruso…);
 *   3. el país aproximado por IP (api.country.is, gratuito y sin clave; se guarda 30 días en este navegador), con
 *      PAISES: los países donde se entiende cada idioma;
 *   4. el inglés.
 * Los buscadores y las vistas previas de redes sociales no se redirigen: la portada en español sigue indexada.
 */
(function () {
  'use strict';
  if (window.SUNQU_I18N) return;
  var IDIOMAS = ['es', 'en', 'pt', 'fr', 'de', 'it', 'ru'];
  // /en/journey.html → raíz «/», idioma «en», archivo «journey.html» (también bajo una subcarpeta, p. ej. /sunqu_onepage/)
  var m = window.location.pathname.match(/^(.*?\/)(?:(en|pt|fr|de|it|ru)\/)?([^\/]*)$/);
  var raiz = m ? m[1] : '/';
  var lang = (m && m[2]) || 'es';
  var archivo = m && m[3] && m[3] !== 'index.html' ? m[3] : '';
  var alternos = {};
  IDIOMAS.forEach(function (l) { alternos[l] = raiz + (l === 'es' ? '' : l + '/') + archivo; });
  window.SUNQU_I18N = {
    lang: lang,
    base: 'es',
    prefijo: '',
    alternos: alternos,
    selector: true,
    contenido: lang !== 'es', // content/<idioma>/*.json
    dic: window.SUNQU_I18N_DIC || {},
  };
  document.documentElement.lang = lang;

  // ── Idioma automático en la portada ─────────────────────────────────────
  if (lang !== 'es' || archivo !== '') return;
  if (/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|discord|preview|lighthouse|headlesschrome/i.test(navigator.userAgent || '')) return;

  // Idiomas del navegador que se entienden con uno de la web (código ISO 639-1)
  var PARIENTES = {
    es: ['ca', 'gl', 'eu', 'ast', 'an', 'qu', 'ay', 'gn'],
    pt: ['mwl'],
    fr: ['ht', 'wa', 'br', 'co', 'oc'],
    de: ['lb', 'gsw', 'rm', 'li'],
    it: ['sc', 'scn', 'nap', 'lij', 'fur', 'vec'],
    ru: ['be', 'kk', 'ky', 'tg', 'tt', 'ba', 'cv', 'sah', 'ce', 'os'],
  };
  // País (ISO 3166-1) → idioma que entiende la mayoría de quien llega con un navegador en otro idioma
  var PAISES = {
    // Sudamérica, Centroamérica, México, el Caribe hispano, España, Andorra y Guinea Ecuatorial
    es: 'AR BO CL CO EC PY PE UY VE GY SR BZ CR SV GT HN NI PA MX CU DO PR ES AD GQ',
    // Brasil, Portugal y los países de lengua portuguesa
    pt: 'BR PT AO MZ CV GW ST TL',
    // Francia y sus territorios, Mónaco, Luxemburgo, el Magreb y África francófona
    fr: 'FR MC LU GP MQ GF RE YT PM BL MF NC PF WF DZ MA TN SN CI ML BF NE GN BJ TG CM CD CG GA CF TD MG DJ KM BI HT',
    // Alemania, Austria, Suiza y Liechtenstein
    de: 'DE AT CH LI',
    // Italia, San Marino y el Vaticano
    it: 'IT SM VA',
    // Rusia y países donde el ruso se usa a diario
    ru: 'RU BY KZ KG TJ UZ TM AM',
  };

  function cookie(n) {
    var c = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)'));
    return c ? decodeURIComponent(c[1]) : '';
  }
  function guardar(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function leer(k) { try { return window.localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  // Va al idioma elegido (sin dejar la portada en español en el historial) y deja anotado cómo se eligió, para el
  // evento language_detected (js/sunqu-content.js)
  function ir(l, fuente) {
    document.cookie = 'sunqu_lang_src=' + fuente + '; Max-Age=120; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    if (l !== 'es') window.location.replace(alternos[l] + window.location.search + window.location.hash);
    return l;
  }
  function idiomaDe(codigo) {
    var c = String(codigo || '').toLowerCase().split(/[-_]/)[0];
    if (IDIOMAS.indexOf(c) >= 0) return c;
    for (var l in PARIENTES) if (PARIENTES[l].indexOf(c) >= 0) return l;
    return '';
  }
  function idiomaPais(p) {
    p = String(p || '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(p)) return '';
    for (var l in PAISES) if ((' ' + PAISES[l] + ' ').indexOf(' ' + p + ' ') >= 0) return l;
    return 'en';
  }

  // 1. Preferencia guardada
  var pref = cookie('sunqu_language');
  if (IDIOMAS.indexOf(pref) >= 0) { ir(pref, 'saved_preference'); return; }

  // 2. Idioma del navegador
  var nav = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  for (var i = 0; i < nav.length; i++) {
    var l = idiomaDe(nav[i]);
    if (l) { ir(l, 'browser'); return; }
  }

  // 3. País por IP (guardado 30 días; si no se conoce, se pregunta con un tiempo máximo y la página espera oculta)
  var visto = leer('sunqu-pais').split('|');
  if (/^[A-Z]{2}$/.test(visto[0]) && Date.now() - Number(visto[1]) < 30 * 864e5) { ir(idiomaPais(visto[0]), 'ip'); return; }
  if (!window.fetch) { ir('en', 'default'); return; }
  var raizDoc = document.documentElement;
  raizDoc.style.visibility = 'hidden';
  var listo = false;
  function terminar(l, fuente) {
    if (listo) return;
    listo = true;
    if (ir(l, fuente) === 'es') raizDoc.style.visibility = '';
  }
  setTimeout(function () { terminar('en', 'default'); }, 1500);
  fetch('https://api.country.is/', { credentials: 'omit', cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var p = d && typeof d.country === 'string' ? d.country.toUpperCase() : '';
      if (!/^[A-Z]{2}$/.test(p)) return terminar('en', 'default');
      guardar('sunqu-pais', p + '|' + Date.now());
      terminar(idiomaPais(p), 'ip');
    })
    .catch(function () { terminar('en', 'default'); });
})();
