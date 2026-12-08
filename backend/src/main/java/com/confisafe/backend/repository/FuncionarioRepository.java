package com.confisafe.backend.repository;

import com.confisafe.backend.model.Funcionario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

@Repository
public interface FuncionarioRepository extends JpaRepository<Funcionario, Long>, JpaSpecificationExecutor<Funcionario> {
    @Query("select distinct f.area from Funcionario f where f.empresa.id = :empresaId order by f.area")
    List<String> listarSetoresDaEmpresa(Long empresaId);

    List<Funcionario> findAllByEmpresaId(Long empresaId);
    Optional<Funcionario> findByIdAndEmpresaId(Long id, Long empresaId);
    long countByEmpresaId(Long empresaId);
    long countByEmpresaIdAndStatus(Long empresaId, Funcionario.StatusFuncionario status);
}
