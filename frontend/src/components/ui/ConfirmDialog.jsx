import React, { useEffect } from 'react';
import Icon from './Icon';

/**
 * Dialog de confirmação que substitui window.confirm().
 *
 * Props:
 *   open        {boolean}   — exibe o dialog
 *   title       {string}    — título principal
 *   message     {string}    — mensagem de apoio
 *   confirmLabel{string}    — texto do botão confirmar (default: "Confirmar")
 *   cancelLabel {string}    — texto do botão cancelar (default: "Cancelar")
 *   variant     {string}    — 'danger' | 'warning' | 'info' (default: 'danger')
 *   onConfirm   {function}  — callback ao confirmar
 *   onCancel    {function}  — callback ao cancelar / fechar
 */
const ConfirmDialog = ({
  open,
  title = 'Confirmar ação',
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  // Fechar com Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape') onCancel?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onCancel]);

  if (!open) return null;

  const iconMap = { danger: 'alert-triangle', warning: 'alert-circle', info: 'info' };
  const iconName = iconMap[variant] || 'alert-triangle';

  return (
    <div className="confirm-backdrop" onClick={onCancel} role="dialog" aria-modal="true">
      <div className="confirm-panel" onClick={(e) => e.stopPropagation()}>
        <div className={`confirm-icon confirm-icon--${variant}`}>
          <Icon name={iconName} size={28} />
        </div>
        <h3 className="confirm-title">{title}</h3>
        {message && <p className="confirm-message">{message}</p>}
        <div className="confirm-actions">
          <button className="btn-secondary" onClick={onCancel}>{cancelLabel}</button>
          <button className={`btn-confirm btn-confirm--${variant}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
