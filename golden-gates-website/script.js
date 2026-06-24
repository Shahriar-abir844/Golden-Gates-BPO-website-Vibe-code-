/* Goldengate Home Solutions — interactions */
(function () {
  "use strict";

  // Open the gate on load
  window.addEventListener("load", function () {
    requestAnimationFrame(function () { document.body.classList.add("loaded"); });
  });

  // Current year in footer
  var yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();

  // Typewriter effect for the hero headline
  (function typeHero() {
    var h = document.getElementById("hero-title");
    if (!h) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // keep the static headline
    var segs = [["We keep what’s ", ""], ["behind the gate.", "gilt-i"]];
    h.innerHTML = '<span class="tw-out"></span><span class="tw-caret" aria-hidden="true"></span>';
    var out = h.querySelector(".tw-out");
    var si = 0, ci = 0, cur = null;
    function step() {
      if (si >= segs.length) return;       // caret keeps blinking
      var seg = segs[si];
      if (ci === 0) { cur = document.createElement("span"); if (seg[1]) cur.className = seg[1]; out.appendChild(cur); }
      cur.textContent = seg[0].slice(0, ci + 1);
      ci++;
      if (ci >= seg[0].length) { si++; ci = 0; }
      setTimeout(step, 52 + Math.random() * 46);
    }
    setTimeout(step, 650);
  })();

  // Mobile nav
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Scroll reveal
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // ---------- Live weather (Open-Meteo + BigDataCloud) ----------
  var wx = {
    temp: document.getElementById("wxTemp"),
    cond: document.getElementById("wxCond"),
    loc:  document.getElementById("wxLoc")
  };
  // Default: New York, NY (Goldengate's home base across NY State)
  var DEFAULT_LOC = { lat: 40.7128, lon: -74.0060, label: "New York, NY" };

  if (wx.temp) {
    var codeText = function (c) {
      if (c === 0) return "Clear";
      if (c <= 2) return "Partly cloudy";
      if (c === 3) return "Overcast";
      if (c <= 48) return "Fog";
      if (c <= 57) return "Drizzle";
      if (c <= 67) return "Rain";
      if (c <= 77) return "Snow";
      if (c <= 82) return "Rain showers";
      if (c <= 86) return "Snow showers";
      return "Storm";
    };
    var fetchWeather = function (lat, lon, label) {
      var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
        "&longitude=" + lon + "&current=temperature_2m,weather_code&temperature_unit=fahrenheit";
      fetch(url).then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.current) {
          wx.temp.textContent = Math.round(d.current.temperature_2m) + "°";
          wx.cond.textContent = codeText(d.current.weather_code);
        }
        if (label && wx.loc) wx.loc.textContent = label;
      }).catch(function () {
        wx.cond.textContent = "New York, NY";
      });
    };
    var reverseGeocode = function (lat, lon) {
      fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + lat +
        "&longitude=" + lon + "&localityLanguage=en")
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var name = d.city || d.locality || d.principalSubdivision;
          if (name && wx.loc) wx.loc.textContent = name + (d.principalSubdivisionCode ? ", " + d.principalSubdivisionCode.replace("US-", "") : "");
        }).catch(function () {});
    };
    // Show New York weather by default — we don't prompt for the visitor's
    // location (no permission modal). reverseGeocode stays available if you
    // ever want to wire it to an explicit "use my location" control.
    void reverseGeocode;
    fetchWeather(DEFAULT_LOC.lat, DEFAULT_LOC.lon, DEFAULT_LOC.label);
  }

  // ---------- Quote form ----------
  var form = document.getElementById("quoteForm");
  if (form) {
    // Set this to your deployed backend (server/) to send via API instead of email app.
    var QUOTE_ENDPOINT = ""; // e.g. "https://your-app.onrender.com/api/quote"
    var note = document.getElementById("formNote");

    var setNote = function (msg, kind) {
      if (!note) return;
      note.textContent = msg;
      note.className = "form-note" + (kind ? " " + kind : "");
    };

    var mailtoFallback = function (data) {
      var subject = "Quote request — " + (data.service || "Property service");
      var body =
        "Name: " + data.name + "\n" +
        "Email: " + data.email + "\n" +
        "Phone: " + (data.phone || "—") + "\n" +
        "Property address: " + data.address + "\n" +
        "Service needed: " + (data.service || "—") + "\n\n" +
        "Details:\n" + (data.message || "—");
      window.location.href = "mailto:usbdrealtysolutionsllc@gmail.com?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      setNote("Opening your email app to send the request…", "ok");
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.botcheck && form.botcheck.checked) return; // honeypot

      var data = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        address: form.address.value.trim(),
        service: form.service.value,
        message: form.message.value.trim()
      };
      if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || !data.address) {
        setNote("Please add your name, a valid email, and the property address.", "err");
        return;
      }

      if (!QUOTE_ENDPOINT) { mailtoFallback(data); return; }

      setNote("Sending…", "");
      fetch(QUOTE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name, email: data.email, phone: data.phone,
          property_address: data.address, service_needed: data.service, message: data.message
        })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res && res.success) { form.reset(); setNote("Thanks — your request is in. We'll reply, usually the same business day.", "ok"); }
        else { setNote((res && res.message) || "Could not send. Please call or email us.", "err"); }
      }).catch(function () { mailtoFallback(data); });
    });
  }
})();
