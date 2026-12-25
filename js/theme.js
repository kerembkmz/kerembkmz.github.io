(function () {
  var t = 'light';
  try {
    var s = localStorage.getItem('site-theme');
    if (s === 'dark' || s === 'light') t = s;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
  } catch (e) {}
  if (t === 'dark') document.documentElement.classList.add('dark');
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-theme-toggle]') : null;
    if (!b) return;
    var dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('site-theme', dark ? 'dark' : 'light'); } catch (err) {}
  });
})();
