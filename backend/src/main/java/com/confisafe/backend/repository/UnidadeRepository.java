package com.confisafe.backend.repository;

import com.confisafe.backend.model.Unidade;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UnidadeRepository extends JpaRepository<Unidade, Long> {
    List<Unidade> findAllByEmpresaIdOrderByNome(Long empresaId);
    boolean existsByEmpresaIdAndNomeIgnoreCaseAndIdNot(Long empresaId, String nome, Long id);
    Optional<Unidade> findByIdAndEmpresaId(Long id, Long empresaId);
}
