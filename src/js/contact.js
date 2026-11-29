/**
 * Contact Page Email Link
 * Preserves exact readout presentation for the verified contact email.
 */

export function initContact() {
  const container = document.querySelector('[data-email-typer]');
  if (!container) return;

  const prefixEl = container.querySelector('.contact-email-prefix > span');
  const localPart = container.getAttribute('data-local-part') || '';
  if (!prefixEl || !localPart) return;

  prefixEl.textContent = localPart;
}
