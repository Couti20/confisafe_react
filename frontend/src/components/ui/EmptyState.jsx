import React from 'react';
import Icon from './Icon';

/**
 * Estado vazio para tabelas e listas.
 *
 * Props:
 *   icon    {string}    — nome do ícone (padrão: 'file-text')
 *   title   {string}    — título principal
 *   message {string}    — mensagem de apoio (opcional)
 *   action  {ReactNode} — botão ou link de ação (opcional)
 */
const EmptyState = ({ icon = 'file-text', title, message, action }) => (
  <div className="empty-state">
    <div className="empty-state-icon">
      <Icon name={icon} size={48} strokeWidth={1.5} />
    </div>
    {title && <h4 className="empty-state-title">{title}</h4>}
    {message && <p className="empty-state-message">{message}</p>}
    {action && <div className="empty-state-action">{action}</div>}
  </div>
);

export default EmptyState;
