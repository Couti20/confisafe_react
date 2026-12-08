package com.confisafe.backend.repository;

import com.confisafe.backend.model.Epi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EpiRepository extends JpaRepository<Epi, Long> {
    List<Epi> findAllByEmpresaId(Long empresaId);
    Optional<Epi> findByIdAndEmpresaId(Long id, Long empresaId);
}
