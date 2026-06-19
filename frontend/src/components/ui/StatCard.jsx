import React from 'react';
import Icon from './Icon';

/**
 * Card de estatística (ícone + tendência + valor + rótulo).
 *
 * @param {React.ReactNode} icon - ícone exibido (ex.: <Icon name="users" />)
 * @param {string|number} value - valor principal
 * @param {string} label - rótulo descritivo
 * @param {string} [trend] - texto da tendência (ex.: "+5%")
 * @param {'up'|'down'|'neutral'} [trendType] - direção da tendência
 * @param {string} [color] - variação de cor do card (blue, green, orange, success...)
 */
const StatCard = ({ icon, value, label, trend, trendType = 'neutral', color = 'default' }) => {
  return (
    <div className={`stat-card stat-card--${color}`}>
      <div className="stat-header">
        <div className={`stat-icon-wrapper stat-icon-wrapper--${color}`}>
          <span className="stat-icon">{icon}</span>
        </div>
        {trend && (
          <div className={`stat-trend stat-trend--${trendType}`}>
            <Icon name={`trend-${trendType}`} size={14} strokeWidth={3} />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className="stat-body">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
};

export default StatCard;
