import React from 'react';
import Icon from './Icon';

/**
 * Modal genérico (backdrop + painel + cabeçalho + corpo + rodapé).
 * Fecha ao clicar no backdrop ou no botão X. Cliques dentro do painel não
 * propagam. Reutiliza as classes de modal já existentes no CSS.
 *
 * @param {string} title - título do modal
 * @param {string} [subtitle] - subtítulo opcional
 * @param {function} onClose - chamado para fechar o modal
 * @param {React.ReactNode} children - corpo do modal
 * @param {React.ReactNode} [footer] - conteúdo do rodapé (botões)
 * @param {string} [panelClassName] - classe extra do painel (ex.: "modal-edit")
 */
const Modal = ({ title, subtitle, onClose, children, footer, panelClassName = '' }) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${panelClassName}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{title}</h3>
            {subtitle && <p className="modal-subtitle">{subtitle}</p>}
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Fechar">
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
