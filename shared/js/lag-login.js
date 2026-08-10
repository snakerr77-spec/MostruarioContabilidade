(() => {
  "use strict";
  const selectOne = (...selectors) => document.querySelector(selectors.join(", "));
  const scriptUrl = document.currentScript?.src || window.location.href;

  function showMessage(text, success = false) {
    const node = selectOne("#loginMessage", "#authMessage", ".lag-login-message");
    if (!node) return;
    node.textContent = text;
    node.classList.toggle("active", Boolean(text));
    node.classList.toggle("success", success);
    node.classList.toggle("error", !success && Boolean(text));
    node.style.color = success ? "#139665" : "#d74655";
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = selectOne("#lagLoginForm", "#loginForm", "form");
    const email = selectOne("#loginEmail", "#email", "input[type='email']");
    const password = selectOne("#loginPassword", "#password", "input[type='password']");
    const remember = selectOne("#rememberLogin", "#lembrarAcesso", "input[name='remember']");
    const togglePassword = selectOne("#toggleLoginPassword", "#togglePassword");
    const button = selectOne("#loginButton", ".lag-login-submit");
    const redirect = new URLSearchParams(location.search).get("redirect");
    if (!form || !email || !password) return;

    email.value = localStorage.getItem("lag-login-email") || "";
    togglePassword?.addEventListener("click", () => {
      password.type = password.type === "password" ? "text" : "password";
      togglePassword.innerHTML = password.type === "password"
        ? '<i class="fa-regular fa-eye"></i>'
        : '<i class="fa-regular fa-eye-slash"></i>';
    });

    form.addEventListener("submit", async event => {
      event.preventDefault();
      showMessage("");
      button?.setAttribute("disabled", "disabled");
      button?.classList.add("loading");
      try {
        if (!window.LAGLocalAuth) throw new Error("O módulo de acesso local não foi carregado.");
        await window.LAGLocalAuth.login(email.value.trim(), password.value, Boolean(remember?.checked));
        if (remember?.checked) localStorage.setItem("lag-login-email", email.value.trim());
        else localStorage.removeItem("lag-login-email");
        showMessage("Acesso liberado. Abrindo o painel...", true);
        const home = new URL("../../home-page/index.html", scriptUrl).href;
        setTimeout(() => { location.href = redirect || home; }, 220);
      } catch (error) {
        showMessage(error.message || "Não foi possível entrar no sistema.");
      } finally {
        button?.removeAttribute("disabled");
        button?.classList.remove("loading");
      }
    });
  });
})();
