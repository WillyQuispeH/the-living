// Al iniciar el servidor: envía los leads que quedaron pendientes antes de un reinicio.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { retryPendingLeads } = await import("./app/api/forms/asset-leads");
  void retryPendingLeads();
}
