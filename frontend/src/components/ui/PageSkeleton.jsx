import React from 'react';

/**
 * Skeleton de carregamento para páginas internas.
 * Simula a estrutura de page-header + cards + tabela.
 */
const PageSkeleton = () => (
  <div className="page-skeleton" aria-busy="true" aria-label="Carregando...">
    {/* Header */}
    <div className="skeleton-header">
      <div className="skeleton-block skeleton-title" />
      <div className="skeleton-block skeleton-subtitle" />
    </div>
    {/* Stats cards */}
    <div className="skeleton-cards">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-block skeleton-card-icon" />
          <div className="skeleton-card-body">
            <div className="skeleton-block skeleton-card-value" />
            <div className="skeleton-block skeleton-card-label" />
          </div>
        </div>
      ))}
    </div>
    {/* Table rows */}
    <div className="skeleton-table">
      <div className="skeleton-block skeleton-table-header" />
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="skeleton-row">
          <div className="skeleton-block skeleton-cell skeleton-cell--avatar" />
          <div className="skeleton-block skeleton-cell skeleton-cell--long" />
          <div className="skeleton-block skeleton-cell skeleton-cell--medium" />
          <div className="skeleton-block skeleton-cell skeleton-cell--short" />
          <div className="skeleton-block skeleton-cell skeleton-cell--badge" />
        </div>
      ))}
    </div>
  </div>
);

export default PageSkeleton;
