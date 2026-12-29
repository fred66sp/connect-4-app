/**
 * Trampa de foco de los diálogos modales: al pulsar Tab mantiene el foco
 * dentro del diálogo y lo hace circular por sus controles.
 */
const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function atraparFoco(dialogo: HTMLElement, evento: KeyboardEvent): void {
  if (evento.key !== "Tab") return;
  const enfocables = Array.from(dialogo.querySelectorAll<HTMLElement>(SELECTOR_ENFOCABLES));
  const primero = enfocables[0];
  const ultimo = enfocables[enfocables.length - 1];
  if (!primero || !ultimo) {
    evento.preventDefault();
    dialogo.focus();
    return;
  }
  const activo = document.activeElement;
  const fuera = !dialogo.contains(activo);
  if (evento.shiftKey) {
    if (activo === primero || activo === dialogo || fuera) {
      evento.preventDefault();
      ultimo.focus();
    }
  } else if (activo === ultimo || activo === dialogo || fuera) {
    evento.preventDefault();
    primero.focus();
  }
}
