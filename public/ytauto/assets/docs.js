/* ytauto Studio guide pages: reading progress, table of contents, copy buttons, OS tabs, download links. */
(function () {
  document.documentElement.classList.remove("no-js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* values come from /ytauto/assets/config.js */
  var SITE = window.YTAUTO_SITE || {};
  $$("[data-download]").forEach(function (el) {
    if (SITE.downloadUrl) { if (el.tagName === "A") { el.href = SITE.downloadUrl; el.target = "_blank"; el.rel = "noopener"; } }
    else el.hidden = true;
  });
  $$("[data-nodownload]").forEach(function (el) { el.hidden = !!SITE.downloadUrl; });
  $$("[data-support]").forEach(function (el) {
    if (!SITE.supportEmail) { el.hidden = true; return; }
    var a = el.querySelector("a.mail");
    if (a) { a.href = "mailto:" + SITE.supportEmail; a.textContent = SITE.supportEmail; }
  });

  /* copy buttons on code blocks */
  $$(".codebox").forEach(function (box) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "copy"; b.textContent = "Copy";
    b.addEventListener("click", function () {
      var t = box.querySelector("code").innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {
        b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1600);
      }, function () { b.textContent = "Select and copy"; });
    });
    box.appendChild(b);
  });

  /* Windows / Mac tabs */
  $$(".os-tabs").forEach(function (bar) {
    var tabs = $$('[role="tab"]', bar);
    function pick(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t); });
      t.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (n) { e.preventDefault(); pick(tabs[(i + n + tabs.length) % tabs.length], true); }
      });
    });
    if (/Mac/i.test(navigator.platform || navigator.userAgent) && tabs[1]) pick(tabs[1]);
  });

  /* reading progress */
  var bar = document.querySelector(".progress");
  function prog() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? h.scrollTop / max : 0) + ")";
  }
  window.addEventListener("scroll", prog, { passive: true }); prog();

  /* table of contents follows the reader */
  var links = $$(".toc a");
  if ("IntersectionObserver" in window && links.length) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.classList.remove("on"); });
          map[e.target.id].classList.add("on");
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* gentle reveal */
  if (reduce || !("IntersectionObserver" in window)) { $$(".rv").forEach(function (e) { e.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.08 });
  $$(".rv").forEach(function (e) { io.observe(e); });
})();
