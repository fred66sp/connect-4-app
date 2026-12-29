/** Rutas públicas de archivos estáticos; respeta la base de Vite (`/` o `/connect-4-app/`). */
export function rutaPublica(ruta: string): string {
  return `${import.meta.env.BASE_URL}${ruta.replace(/^\/+/, "")}`;
}
