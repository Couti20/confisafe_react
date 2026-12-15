import { useEffect, useRef } from 'react';

const SELETORES_FOCO =
  'button:not(:disabled), a[href], input:not(:disabled):not([type="hidden"]), select:not(:disabled), ' +
  'textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

function elementosComFoco(painel) {
  return [...painel.querySelectorAll(SELETORES_FOCO)]
    .filter((elemento) => elemento.tabIndex >= 0 && elemento.getClientRects().length > 0);
}

export default function useDialogFocus(open, onClose) {
  const ref = useRef(null);

  useEffect(() => {
    const painel = ref.current;
    if (!open || !painel) return;
    const anterior = document.activeElement;
    const elementos = elementosComFoco(painel);
    const inicial = elementos.find((elemento) => elemento.hasAttribute('data-dialog-inicial'));
    (inicial ?? elementos[0] ?? painel).focus();

    return () => {
      if (anterior?.isConnected) anterior.focus();
    };
  }, [open]);

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose?.();
    } else if (event.key === 'Tab' && ref.current) {
      const elementos = elementosComFoco(ref.current);
      if (elementos.length === 0) {
        event.preventDefault();
        return;
      }
      const indice = elementos.indexOf(document.activeElement);
      if (event.shiftKey && indice <= 0) {
        event.preventDefault();
        elementos[elementos.length - 1].focus();
      } else if (!event.shiftKey && (indice === -1 || indice === elementos.length - 1)) {
        event.preventDefault();
        elementos[0].focus();
      }
    }
  }

  return { ref, onKeyDown };
}
