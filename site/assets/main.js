// AK Digital Solutions: Animationen und Problem-Formular. Keine externen Bibliotheken.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Elemente beim Scrollen einblenden, Ablauf-Grafiken nur abspielen, wenn sichtbar
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.target.classList.contains("flow")) {
        e.target.classList.toggle("playing", e.isIntersecting);
      }
      if (e.isIntersecting) e.target.classList.add("in");
    });
  }, { threshold: 0.15 }) : null;
  document.querySelectorAll(".reveal, .flow").forEach(function (el) {
    if (io && !reduce) io.observe(el); else el.classList.add("in", "playing");
  });

  // Einstieg: Kacheln ordnen sich, ein Klick oder Tipp wirbelt sie neu durcheinander
  var order = document.querySelector(".order-anim");
  if (order) {
    setTimeout(function () { order.classList.add("ordered"); }, reduce ? 0 : 700);
    order.addEventListener("click", function () {
      if (reduce) return;
      order.classList.remove("ordered");
      setTimeout(function () { order.classList.add("ordered"); }, 900);
    });
  }

  // Reiter der Beispiele
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".flow-tabs [role=tab]"));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) { panel.classList.add("in", "playing"); }
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var n = tabs[(i + d + tabs.length) % tabs.length];
      select(n); n.focus();
    });
  });

  // Problem-Formular
  var form = document.getElementById("problem-form");
  if (!form) return;
  var MIN = 20;
  var problem = document.getElementById("f-problem");
  var hint = document.getElementById("problem-hint");
  var fields = document.getElementById("contact-fields");
  var name = document.getElementById("f-name");
  var email = document.getElementById("f-email");
  var consent = document.getElementById("f-consent");
  var submit = document.getElementById("f-submit");
  var err = document.getElementById("form-error");

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function update() {
    var len = problem.value.trim().length;
    if (len >= MIN) {
      if (fields.hidden) fields.hidden = false;
      hint.textContent = "Gut beschrieben. Jetzt fehlen nur noch deine Kontaktdaten.";
      hint.classList.add("ok");
    } else {
      hint.textContent = len === 0 ? "Noch ein paar Worte, dann geht es weiter." : "Noch " + (MIN - len) + " Zeichen, dann geht es weiter.";
      hint.classList.remove("ok");
    }
    submit.disabled = !(len >= MIN && name.value.trim().length > 1 && validEmail(email.value.trim()) && consent.checked);
  }
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  // KI-Assistenten im Browser (WebMCP) füllen Felder ohne Tippen aus
  if (document.modelContext && document.modelContext.addEventListener) {
    document.modelContext.addEventListener("toolactivated", function () { update(); });
  }

  // Herkunft der Anfrage (z. B. Google-Ads-Kampagne), nur aus der Adresse gelesen, nichts wird gespeichert
  function herkunft() {
    var q = new URLSearchParams(location.search), out = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "msclkid"].forEach(function (k) {
      var v = q.get(k);
      if (v) out[k] = v.slice(0, 200);
    });
    return out;
  }

  var result = document.getElementById("result");
  function show(id, text) { document.getElementById(id).textContent = text || ""; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    update();
    if (submit.disabled) return;
    err.hidden = true;
    submit.disabled = true;
    submit.textContent = "Wird gesendet …";

    var data = Object.fromEntries(new FormData(form).entries());
    data.consent = consent.checked;
    data.website = document.getElementById("f-hp").value;
    data.herkunft = herkunft();
    if (document.referrer && document.referrer.indexOf(location.origin) !== 0) data.herkunft.referrer = document.referrer.slice(0, 200);

    fetch("/api/anfrage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; });
    }).then(function (res) {
      if (!res.ok || !res.body.ok) throw new Error(res.body.error || "Senden fehlgeschlagen");
      form.classList.add("sent");
      result.hidden = false;
      show("r-name", data.name.trim().split(" ")[0]);
      result.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      var a = res.body.analysis;
      document.getElementById("r-loading").hidden = true;
      if (a && a.analyse) {
        show("r-analysis", a.analyse);
        var ul = document.getElementById("r-steps");
        ul.textContent = "";
        (a.punkte || []).forEach(function (x) {
          var li = document.createElement("li");
          var b = document.createElement("strong"); b.textContent = x.problem;
          var t = document.createElement("span"); t.textContent = x.ansatz;
          li.appendChild(b); li.appendChild(t); ul.appendChild(li);
        });
        document.getElementById("r-points").hidden = !(a.punkte && a.punkte.length);
        document.getElementById("r-body").hidden = false;
      } else {
        var p = document.createElement("p");
        p.className = "r-note";
        p.textContent = "Die automatische Einschätzung ist gerade nicht verfügbar. Deine Anfrage ist trotzdem angekommen.";
        result.appendChild(p);
      }
    }).catch(function (e2) {
      err.textContent = (e2 && e2.message ? e2.message + ". " : "") + "Bitte versuch es noch einmal oder schreib mir direkt an kontakt@ak-ds.com.";
      err.hidden = false;
      submit.textContent = "Problem absenden";
      update();
    });
  });
})();
