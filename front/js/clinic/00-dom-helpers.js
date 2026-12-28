'use strict';
{
  const on$ = (el, t, f, o) =>
    el.addEventListener(
      t,
      (e) => {
        if (FX.is('vet')) return f(e);
      },
      o,
    ); /* only the tool on screen listens */
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const LOGO = document.getElementById('logo').src;

