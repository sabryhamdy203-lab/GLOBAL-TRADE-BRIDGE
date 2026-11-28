/* ============================================================
   GLOBAL TRADE BRIDGE — Development Version
   - Mobile navigation
   - Config-driven contact links (assets/js/site-config.js)
   - Multi-step (wizard) forms with per-step validation
   - Quantity stepper, URL prefill (?category=N&product=...)
   - Client-side form validation (EN + AR)
   - Local tracking reference + follow-up links that compose
     a message in the visitor's own email app or WhatsApp
   - Contact form composes a mailto: or WhatsApp message —
     no backend, no tracking, nothing is sent automatically.

   DEV STORAGE: submissions are also stored ONLY in this
   browser's localStorage (key: "gtb_submissions").
   ============================================================ */

(function () {
  "use strict";

  var LANG = (document.documentElement.lang || "en").indexOf("ar") === 0 ? "ar" : "en";
  var CFG = window.GTB_CONFIG || { CONTACT_EMAIL: "", CONTACT_PHONE: "", WHATSAPP: "", IS_PLACEHOLDER: true };

  var MSG = {
    en: {
      required: function (label) { return label + " is required."; },
      email: "Please enter a valid email address.",
      number: "Please enter a valid number.",
      fileType: function (exts) { return "File type not allowed. Use: " + exts + "."; },
      fileSize: "File is too large. Maximum size is 10 MB.",
      placeholderBadge: "Placeholder — edit site-config.js",
      followupLine: function (ref, formName) { return "Hello, I am following up on my inquiry " + ref + " (form: " + formName + ")."; },
      followSubject: function (ref) { return "Follow-up on inquiry " + ref; },
      followupWhatsapp: "Follow up via WhatsApp",
      followupEmail: "Follow up via Email",
      trackFound: function (formName, ref, date) { return "Found: " + formName + " inquiry " + ref + ", saved on this device " + date + ". Status: stored in this browser, awaiting the owner's follow-up."; },
      trackNotFound: "No inquiry with this reference was found in this browser. Check the reference, and use the same browser you submitted from."
    },
    ar: {
      required: function (label) { return "حقل «" + label + "» مطلوب."; },
      email: "يرجى إدخال بريد إلكتروني صحيح.",
      number: "يرجى إدخال رقم صحيح.",
      fileType: function (exts) { return "نوع الملف غير مسموح. الأنواع المسموحة: " + exts + "."; },
      fileSize: "الملف كبير جدًا. الحد الأقصى للحجم 10 ميجابايت.",
      placeholderBadge: "بيانات مؤقتة — عدِّل ملف site-config.js",
      followupLine: function (ref, formName) { return "مرحبًا، أتابع بخصوص استفساري رقم " + ref + " (النموذج: " + formName + ")."; },
      followSubject: function (ref) { return "متابعة الاستفسار رقم " + ref; },
      followupWhatsapp: "متابعة عبر واتساب",
      followupEmail: "متابعة عبر البريد",
      trackFound: function (formName, ref, date) { return "تم العثور عليه: استفسار «" + formName + "» رقم " + ref + "، محفوظ على هذا الجهاز بتاريخ " + date + ". الحالة: محفوظ في هذا المتصفح، بانتظار متابعة المالك."; },
      trackNotFound: "لم يتم العثور على استفسار بهذا الرقم في هذا المتصفح. تأكد من الرقم، واستخدم نفس المتصفح الذي أرسلت منه."
    }
  }[LANG];

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }

  /* ---------- Config-driven contact links ---------- */
  function placeholderBadge() {
    var b = document.createElement("span");
    b.className = "placeholder-badge";
    b.textContent = MSG.placeholderBadge;
    return b;
  }
  document.querySelectorAll("[data-contact]").forEach(function (el) {
    var kind = el.getAttribute("data-contact");
    if (kind === "email") {
      el.setAttribute("href", "mailto:" + CFG.CONTACT_EMAIL);
      if (el.hasAttribute("data-show-value")) { el.textContent = CFG.CONTACT_EMAIL; }
    } else if (kind === "phone") {
      el.setAttribute("href", "tel:" + CFG.CONTACT_PHONE);
      if (el.hasAttribute("data-show-value")) { el.textContent = CFG.CONTACT_PHONE; }
    } else if (kind === "whatsapp") {
      el.setAttribute("href", "https://wa.me/" + CFG.WHATSAPP);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
      if (el.hasAttribute("data-show-value")) { el.textContent = "+" + CFG.WHATSAPP; }
    }
    if (CFG.IS_PLACEHOLDER && el.hasAttribute("data-show-value")) {
      el.insertAdjacentElement("afterend", placeholderBadge());
    }
  });

  /* ---------- Form validation ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
  var ALLOWED_FILE_EXT = ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "jpeg", "png"];

  function setError(field, message) {
    var wrap = field.closest(".form-field");
    if (!wrap) { return; }
    wrap.classList.add("invalid");
    var err = wrap.querySelector(".field-error");
    if (err) { err.textContent = message; }
    field.setAttribute("aria-invalid", "true");
  }

  function clearError(field) {
    var wrap = field.closest(".form-field");
    if (!wrap) { return; }
    wrap.classList.remove("invalid");
    field.removeAttribute("aria-invalid");
  }

  function validateField(field) {
    clearError(field);
    var value = (field.value || "").trim();
    var label = field.getAttribute("data-label") || field.name || "This field";

    if (field.hasAttribute("required")) {
      if (field.type === "file") {
        if (!field.files || field.files.length === 0) {
          setError(field, MSG.required(label));
          return false;
        }
      } else if (field.type === "checkbox") {
        if (!field.checked) {
          setError(field, MSG.required(label));
          return false;
        }
      } else if (value === "") {
        setError(field, MSG.required(label));
        return false;
      }
    }

    if (field.type === "email" && value !== "" && !EMAIL_RE.test(value)) {
      setError(field, MSG.email);
      return false;
    }

    if (field.type === "number" && value !== "" && isNaN(Number(value))) {
      setError(field, MSG.number);
      return false;
    }

    if (field.type === "file" && field.files && field.files.length > 0) {
      var f = field.files[0];
      var ext = (f.name.split(".").pop() || "").toLowerCase();
      if (ALLOWED_FILE_EXT.indexOf(ext) === -1) {
        setError(field, MSG.fileType(ALLOWED_FILE_EXT.join(", ")));
        return false;
      }
      if (f.size > MAX_FILE_BYTES) {
        setError(field, MSG.fileSize);
        return false;
      }
    }

    return true;
  }

  function validateFields(fields) {
    var valid = true;
    var firstInvalid = null;
    fields.forEach(function (field) {
      if (field.type === "submit" || field.type === "button") { return; }
      if (!validateField(field)) {
        valid = false;
        if (!firstInvalid) { firstInvalid = field; }
      }
    });
    if (firstInvalid) { firstInvalid.focus(); }
    return valid;
  }

  function collectData(form) {
    var data = {};
    var fields = form.querySelectorAll("input, select, textarea");
    fields.forEach(function (field) {
      if (!field.name || field.type === "submit" || field.type === "button") { return; }
      if (field.type === "file") {
        data[field.name] = field.files && field.files.length > 0
          ? { name: field.files[0].name, size: field.files[0].size }
          : null;
      } else if (field.type === "checkbox") {
        data[field.name] = field.checked;
      } else {
        data[field.name] = field.value.trim();
      }
    });
    return data;
  }

  function composeMessage(formName, data) {
    var lines = [];
    Object.keys(data).forEach(function (key) {
      var v = data[key];
      if (v === null || v === "" || v === false) { return; }
      if (typeof v === "object") { v = v.name + " (" + Math.round(v.size / 1024) + " KB)"; }
      lines.push(key.replace(/_/g, " ") + ": " + v);
    });
    return "GLOBAL TRADE BRIDGE — " + formName + "\n\n" + lines.join("\n");
  }

  /* ---------- Local tracking reference ---------- */
  function makeReference() {
    var d = new Date();
    var ymd = "" + d.getFullYear()
      + ("0" + (d.getMonth() + 1)).slice(-2)
      + ("0" + d.getDate()).slice(-2);
    var rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return "GTB-" + ymd + "-" + rand;
  }

  /* ---------- Follow-up links (visitor's own apps) ---------- */
  function followupHref(kind, ref, formName) {
    var text = MSG.followupLine(ref, formName);
    if (kind === "whatsapp") {
      return "https://wa.me/" + CFG.WHATSAPP + "?text=" + encodeURIComponent(text);
    }
    return "mailto:" + CFG.CONTACT_EMAIL
      + "?subject=" + encodeURIComponent(MSG.followSubject(ref))
      + "&body=" + encodeURIComponent(text);
  }

  function fillFollowupLinks(container, ref, formName) {
    container.querySelectorAll("[data-followup]").forEach(function (a) {
      a.setAttribute("href", followupHref(a.getAttribute("data-followup"), ref, formName));
    });
  }

  /* ---------- Multi-step (wizard) forms ---------- */
  function initWizard(form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll(".form-step"));
    var navItems = form.querySelectorAll("[data-step-nav]");
    var backBtn = form.querySelector(".btn-step-back");
    var nextBtn = form.querySelector(".btn-step-next");
    var actions = form.querySelector(".form-actions");
    var current = 0;

    function show(i) {
      current = i;
      steps.forEach(function (st, idx) {
        st.classList.toggle("current", idx === i);
        st.hidden = idx !== i;
      });
      navItems.forEach(function (li, idx) {
        li.classList.toggle("current", idx === i);
        li.classList.toggle("done", idx < i);
      });
      if (backBtn) { backBtn.hidden = i === 0; }
      if (nextBtn) { nextBtn.hidden = i === steps.length - 1; }
      if (actions) { actions.hidden = i !== steps.length - 1; }
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        var fields = steps[current].querySelectorAll("input, select, textarea");
        if (!validateFields(fields)) { return; }
        show(Math.min(current + 1, steps.length - 1));
      });
    }
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        show(Math.max(current - 1, 0));
      });
    }
    form._wizardShow = show;
    show(0);
  }

  /* ---------- Quantity stepper ---------- */
  document.querySelectorAll(".qty-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var wrap = btn.closest(".qty-stepper");
      var input = wrap && wrap.querySelector("input");
      if (!input) { return; }
      var cur = parseFloat(input.value);
      if (isNaN(cur)) { cur = 0; }
      var next = cur + parseInt(btn.getAttribute("data-qty"), 10);
      var min = parseFloat(input.getAttribute("min"));
      if (!isNaN(min) && next < min) { next = min; }
      input.value = String(next);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  /* ---------- URL prefill (quote buttons: ?category=N&product=...) ---------- */
  try {
    var params = new URLSearchParams(window.location.search);
    var sourcingForm = document.querySelector('form[data-gtb-form="rfq"], form[data-gtb-form="supply-request"]');
    var catIdx = parseInt(params.get("category"), 10);
    if (sourcingForm && catIdx >= 1) {
      var catSel = sourcingForm.querySelector('select[name="product_category"]');
      if (catSel && catSel.options.length > catIdx) { catSel.selectedIndex = catIdx; }
    }
    var product = params.get("product");
    if (sourcingForm && product) {
      var pn = sourcingForm.querySelector('[name="product_name"], [name="product_sought"]');
      if (pn && !pn.value) { pn.value = product; }
    }
  } catch (e) { /* URLSearchParams unavailable — skip prefill */ }

  /* ---------- Form submit handling ---------- */
  document.querySelectorAll("form[data-gtb-form]").forEach(function (form) {
    var compose = form.getAttribute("data-compose"); // "mailto-whatsapp" on the contact form
    var lastSubmitter = null;
    form.addEventListener("click", function (e) {
      if (e.target && e.target.type === "submit") { lastSubmitter = e.target; }
    });

    // Live re-validation once a field has been marked invalid.
    form.addEventListener("input", function (e) {
      if (e.target.closest && e.target.closest(".form-field.invalid")) {
        validateField(e.target);
      }
    });

    if (form.hasAttribute("data-wizard")) { initWizard(form); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateFields(form.querySelectorAll("input, select, textarea"))) { return; }

      var formName = form.getAttribute("data-gtb-form");
      var data = collectData(form);

      // Store locally only — development preview, nothing is transmitted automatically.
      var record = {
        form: formName,
        lang: LANG,
        reference: makeReference(),
        savedAt: new Date().toISOString(),
        data: data
      };
      try {
        var existing = JSON.parse(localStorage.getItem("gtb_submissions") || "[]");
        existing.push(record);
        localStorage.setItem("gtb_submissions", JSON.stringify(existing));
      } catch (err) {
        // localStorage unavailable (private mode etc.) — still show confirmation.
      }

      var success = form.parentElement.querySelector(".form-success");

      if (compose === "mailto-whatsapp") {
        // Compose a message in the visitor's own email app or WhatsApp.
        // Nothing is sent by the site itself; the visitor reviews and sends.
        var body = composeMessage(formName, data);
        var subject = (data.subject || formName) + " — GLOBAL TRADE BRIDGE";
        var viaWhatsApp = lastSubmitter && lastSubmitter.getAttribute("data-via") === "whatsapp";
        if (viaWhatsApp) {
          window.open("https://wa.me/" + CFG.WHATSAPP + "?text=" + encodeURIComponent(body), "_blank", "noopener");
        } else {
          window.location.href = "mailto:" + CFG.CONTACT_EMAIL
            + "?subject=" + encodeURIComponent(subject)
            + "&body=" + encodeURIComponent(body);
        }
      }

      form.reset();
      if (form._wizardShow) { form._wizardShow(0); }
      if (success) {
        var refEl = success.querySelector(".success-ref");
        if (refEl) { refEl.textContent = record.reference; }
        fillFollowupLinks(success, record.reference, formName);
        success.classList.add("show");
        success.setAttribute("tabindex", "-1");
        success.focus();
      }
    });
  });

  /* ---------- Inquiry tracking lookup (local copies only) ---------- */
  document.querySelectorAll("form[data-track-lookup]").forEach(function (trackForm) {
    var result = trackForm.parentElement.querySelector(".track-result");
    if (!result) { return; }
    trackForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = trackForm.querySelector('[name="reference"]');
      var ref = ((input && input.value) || "").trim().toUpperCase();
      var records = [];
      try { records = JSON.parse(localStorage.getItem("gtb_submissions") || "[]"); } catch (err) {}
      var found = null;
      records.forEach(function (r) {
        if ((r.reference || "").toUpperCase() === ref) { found = r; }
      });
      result.hidden = false;
      result.textContent = "";
      if (found) {
        var date;
        try {
          date = new Date(found.savedAt).toLocaleString(LANG === "ar" ? "ar-EG" : "en-GB");
        } catch (err) { date = found.savedAt; }
        var p = document.createElement("p");
        p.textContent = MSG.trackFound(found.form, found.reference, date);
        result.appendChild(p);
        var actions = document.createElement("div");
        actions.className = "followup-actions";
        [["whatsapp", MSG.followupWhatsapp], ["email", MSG.followupEmail]].forEach(function (pair) {
          var a = document.createElement("a");
          a.className = pair[0] === "whatsapp" ? "btn btn-green" : "btn btn-dark";
          a.setAttribute("href", followupHref(pair[0], found.reference, found.form));
          if (pair[0] === "whatsapp") {
            a.setAttribute("target", "_blank");
            a.setAttribute("rel", "noopener");
          }
          a.textContent = pair[1];
          actions.appendChild(a);
        });
        result.appendChild(actions);
      } else {
        result.textContent = MSG.trackNotFound;
      }
    });
  });
})();
