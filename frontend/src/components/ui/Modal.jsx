import React, { useId } from 'react';
import useDialogFocus from '../../hooks/useDialogFocus';
import Icon from './Icon';

const Modal = ({ title, subtitle, onClose, children, footer, panelClassName = '' }) => {
  const tituloId = useId();
  const descricaoId = useId();
  const dialogo = useDialogFocus(true, onClose);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div {...dialogo} className={`modal ${panelClassName}`} role="dialog" aria-modal="true"
        aria-labelledby={tituloId} aria-describedby={subtitle ? descricaoId : undefined}
        tabIndex={-1} onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id={tituloId} className="modal-title">{title}</h3>
            {subtitle && <p id={descricaoId} className="modal-subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Fechar">
            <Icon name="x" size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

export default Modal;
