/**
 * Open the browser's print dialog for the whole plan, or for one sheet only.
 *
 * Printing with Ctrl+P (without these buttons) prints the whole plan, because the
 * print stylesheet only narrows things down while `data-print="one"` is set.
 */
export function printPlan(sheet?: string) {
  const root = document.documentElement;
  const target = sheet
    ? document.querySelector<HTMLElement>(`[data-sheet="${sheet}"]`)
    : null;

  if (target) {
    target.setAttribute('data-print-target', '');
    root.dataset.print = 'one';
  }

  const cleanup = () => {
    delete root.dataset.print;
    target?.removeAttribute('data-print-target');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
}
