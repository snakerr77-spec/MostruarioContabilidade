(() => {
  "use strict";

  const scriptUrl = document.currentScript?.src || window.location.href;
  const rootUrl = () => new URL("../../index.html", scriptUrl).href;
  const auth = window.LAGLocalAuth;

  window.LAGAuth = {
    getSession: () => auth?.getSession?.() || null,
    clearSession: () => auth?.logout?.(),
    isAuthenticated: () => Boolean(auth?.isAuthenticated?.())
  };

  window.sairDaConta = function sairDaConta() {
    auth?.logout?.();
    window.location.href = rootUrl();
  };

  const path = window.location.pathname.toLowerCase();
  const publicPage = document.body?.dataset.publicPage === "true"
    || path.includes("/cadastro-medico/")
    || path.includes("/laudos-medicos/portal-paciente/");

  if (publicPage) return;
  if (!auth?.isAuthenticated?.()) {
    const redirect = encodeURIComponent(window.location.href);
    window.location.replace(`${rootUrl()}?redirect=${redirect}`);
  }
})();
