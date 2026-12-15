package com.confisafe.backend.repository;

import com.confisafe.backend.dto.FiltroRelatorio;
import com.confisafe.backend.dto.TipoRelatorio;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.model.TreinamentoRegistro;
import com.confisafe.backend.security.EscopoOperacional;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class FiltrosRelatorio {

    private FiltrosRelatorio() {}

    public static Specification<Funcionario> funcionarios(EscopoOperacional escopo, TipoRelatorio tipo, FiltroRelatorio filtro) {
        return (root, query, cb) -> {
            List<Predicate> condicoes = new ArrayList<>();
            condicoes.add(escopo.filtro(root, cb));

            if (filtro.setor() != null) {
                condicoes.add(cb.equal(cb.lower(root.get("area")), filtro.setor().toLowerCase(Locale.ROOT)));
            }
            if (filtro.status() != null) {
                condicoes.add(tipo == TipoRelatorio.EPIS
                        ? conformidade(root, cb, filtro.status())
                        : cb.equal(root.get("status"), Funcionario.StatusFuncionario.valueOf(filtro.status())));
            }
            if (filtro.de() != null) {
                condicoes.add(cb.greaterThanOrEqualTo(root.<LocalDateTime>get("dataCadastro"), filtro.de().atStartOfDay()));
            }
            if (filtro.ate() != null) {
                condicoes.add(cb.lessThanOrEqualTo(root.<LocalDateTime>get("dataCadastro"),
                        filtro.ate().atTime(LocalTime.of(23, 59, 59, 999_999_000))));
            }
            return cb.and(condicoes.toArray(Predicate[]::new));
        };
    }

    public static Specification<TreinamentoRegistro> treinamentos(EscopoOperacional escopo, FiltroRelatorio filtro, LocalDate hoje) {
        return (root, query, cb) -> {
            List<Predicate> condicoes = new ArrayList<>();
            condicoes.add(escopo.filtro(root, cb));
            if (filtro.de() != null) {
                condicoes.add(cb.greaterThanOrEqualTo(root.get("dataConclusao"), filtro.de()));
            }
            if (filtro.ate() != null) {
                condicoes.add(cb.lessThanOrEqualTo(root.get("dataConclusao"), filtro.ate()));
            }
            if (filtro.status() != null) {
                var status = TreinamentoRegistro.StatusTreinamento.valueOf(filtro.status());
                Expression<LocalDate> validade = root.get("validade");
                LocalDate limite = hoje.plusDays(TreinamentoRegistro.DIAS_AVISO_VALIDADE);
                Predicate data = switch (status) {
                    case VENCIDO -> cb.lessThan(validade, hoje);
                    case VENCENDO -> cb.and(cb.greaterThanOrEqualTo(validade, hoje), cb.lessThan(validade, limite));
                    case VALIDO -> cb.greaterThanOrEqualTo(validade, limite);
                };
                condicoes.add(cb.or(data, cb.and(cb.isNull(validade), cb.equal(root.get("status"), status))));
            }
            return cb.and(condicoes.toArray(Predicate[]::new));
        };
    }

    private static Predicate conformidade(Root<Funcionario> root, CriteriaBuilder cb, String status) {
        Expression<Integer> total = cb.sum(
                cb.sum(seConferido(root, cb, "epiCapacete"), seConferido(root, cb, "epiOculos")),
                cb.sum(seConferido(root, cb, "epiLuvas"), seConferido(root, cb, "epiMascara")));
        return switch (status) {
            case "CONFORME" -> cb.equal(total, Funcionario.TOTAL_EPIS);
            case "NAO_CONFORME" -> cb.between(total, Funcionario.MINIMO_EPIS_NAO_CONFORME, Funcionario.TOTAL_EPIS - 1);
            case "CRITICO" -> cb.lt(total, Funcionario.MINIMO_EPIS_NAO_CONFORME);
            default -> throw new IllegalArgumentException("Status EPI inválido.");
        };
    }

    private static Expression<Integer> seConferido(Root<Funcionario> root, CriteriaBuilder cb, String campo) {
        return cb.<Integer>selectCase().when(cb.isTrue(root.get(campo)), 1).otherwise(0);
    }
}
