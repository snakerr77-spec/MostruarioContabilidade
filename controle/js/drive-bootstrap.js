(() => {
  "use strict";
  const settings = window.LAGSettings;
  const activeCity = settings?.getActiveCity?.() || settings?.getCurrentUser?.()?.unit || "Cerquilho";
  const cities = window.LAG_DRIVE_MANIFEST?.cities || {};
  const preferred = (cities[activeCity] && cities[activeCity][0]) || (cities["Cerquilho"] && cities["Cerquilho"][0]) || null;
  const emptyData = {resumo:{fonte:"Base demonstrativa",atualizadoEm:"10/08/2026",exames:{faturamento:0,pagamento:0,lucro:0,quantidade:0},consultas:{faturamento:0,pagamento:0,lucro:0,quantidade:0,quantidadeLinhas:0},geral:{faturamento:0,pagamento:0,lucro:0,quantidade:0}},exames:[],consultas:[]};
  window.LAG_DASHBOARD_DATA = preferred?.dashboardData || emptyData;
  window.LAG_DASHBOARD_ACTIVE_SOURCE = preferred || null;
})();
