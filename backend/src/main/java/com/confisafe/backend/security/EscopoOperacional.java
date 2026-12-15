package com.confisafe.backend.security;

import com.confisafe.backend.model.Empresa;
import com.confisafe.backend.model.Unidade;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;

public record EscopoOperacional(Empresa empresa, Unidade unidade) {
    public Long empresaId() {
        return empresa.getId();
    }

    public Predicate filtro(Root<?> root, CriteriaBuilder cb) {
        return cb.and(
                cb.equal(root.get("empresa"), empresa),
                unidade == null ? cb.isNull(root.get("unidade")) : cb.equal(root.get("unidade"), unidade)
        );
    }
}
