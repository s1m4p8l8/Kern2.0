/* =========================================================
   Kern Studio — сторінка замовлення (order.html)
   Вибір тарифу → форма. Навчальний режим: дані не надсилаються.
   ========================================================= */
(function () {
  const t = (key) => window.KERN.t(key);
  const form = document.getElementById("order");
  if (!form) return;

  const planSelect = document.getElementById("order-plan");
  const statusEl = document.getElementById("order-status");
  const planButtons = document.querySelectorAll("[data-plan]");
  let statusKey = "";

  function setStatus(key, type) {
    statusKey = key;
    statusEl.textContent = key ? t(key) : "";
    statusEl.className = "form__status" + (type ? ` is-${type}` : "");
  }

  // Підсвічуємо картку тарифу, що зараз обраний у формі
  function syncPlans() {
    planButtons.forEach((btn) => {
      const active = btn.dataset.plan === planSelect.value;
      btn.setAttribute("aria-pressed", String(active));
      btn.closest(".plan").classList.toggle("is-selected", active);
    });
  }

  function validateField(el) {
    const valid = el.value.trim().length > 0 && el.checkValidity();
    el.closest(".field").classList.toggle("is-invalid", !valid);
    el.setAttribute("aria-invalid", String(!valid));
    return valid;
  }

  planButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      planSelect.value = btn.dataset.plan;
      validateField(planSelect);
      syncPlans();
      setStatus("");
      document.getElementById("order-form").scrollIntoView({
        behavior: window.KERN.reducedMotion() ? "auto" : "smooth"
      });
      planSelect.focus({ preventScroll: true });
    });
  });

  // Тариф з адреси: order.html?plan=start
  const fromUrl = new URLSearchParams(location.search).get("plan");
  if (fromUrl && planSelect.querySelector(`option[value="${CSS.escape(fromUrl)}"]`)) {
    planSelect.value = fromUrl;
  }
  syncPlans();

  planSelect.addEventListener("change", syncPlans);

  const required = Array.from(form.querySelectorAll("[required]"));
  required.forEach((el) => {
    const recheck = () => {
      if (el.closest(".field").classList.contains("is-invalid")) validateField(el);
    };
    el.addEventListener("input", recheck);
    el.addEventListener("change", recheck);
  });
  form.addEventListener("input", () => { if (statusKey) setStatus(""); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = required.map(validateField);
    const firstBad = results.indexOf(false);
    if (firstBad !== -1) {
      setStatus("order.form.invalid", "error");
      required[firstBad].focus();
      return;
    }
    // Навчальний режим: нічого не надсилаємо.
    // Для реального запуску тут потрібен серверний канал (див. BRANDBOOK → «Відкладено»).
    setStatus("order.form.ok", "success");
  });

  // Перекладаємо поточний статус при зміні мови
  document.addEventListener("kern:langchange", () => {
    if (statusKey) statusEl.textContent = t(statusKey);
  });
})();
