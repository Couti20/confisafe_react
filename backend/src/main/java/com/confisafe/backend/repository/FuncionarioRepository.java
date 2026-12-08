package com.confisafe.backend.repository;

import com.confisafe.backend.model.Funcionario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FuncionarioRepository extends JpaRepository<Funcionario, Long> {
    List<Funcionario> findAllByEmpresaId(Long empresaId);
    Optional<Funcionario> findByIdAndEmpresaId(Long id, Long empresaId);
    long countByEmpresaId(Long empresaId);
    long countByEmpresaIdAndStatus(Long empresaId, Funcionario.StatusFuncionario status);
}
