import React, { useId } from 'react';
import useDialogFocus from '../../hooks/useDialogFocus';
import Icon from './Icon';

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
  const tituloId = useId();
  const descricaoId = useId();
  const dialogo = useDialogFocus(open, onCancel);

  if (!open) return null;

  const iconMap = { danger: 'alert-triangle', warning: 'alert-circle', info: 'info' };
  const iconName = iconMap[variant] || 'alert-triangle';

  return (
    <div className="confirm-backdrop" onClick={onCancel}>
      <div {...dialogo} className="confirm-panel" role="dialog" aria-modal="true"
        aria-labelledby={tituloId} aria-describedby={message ? descricaoId : undefined}
        tabIndex={-1} onClick={(event) => event.stopPropagation()}>
        <div className={`confirm-icon confirm-icon--${variant}`}>
          <Icon name={iconName} size={28} />
        </div>
        <h3 id={tituloId} className="confirm-title">{title}</h3>
        {message && <p id={descricaoId} className="confirm-message">{message}</p>}
        <div className="confirm-actions">
          <button type="button" data-dialog-inicial className="btn-secondary" onClick={onCancel}>{cancelLabel}</button>
          <button type="button" className={`btn-confirm btn-confirm--${variant}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
