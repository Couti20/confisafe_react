package com.confisafe.backend.repository;

import com.confisafe.backend.model.Empresa;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmpresaRepository extends JpaRepository<Empresa, Long> {
    Optional<Empresa> findByCnpj(String cnpj);
    Optional<Empresa> findByEmailCorporativo(String email);
    Optional<Empresa> findByCpf(String cpf);
    boolean existsByCnpj(String cnpj);
    boolean existsByEmailCorporativo(String email);
    boolean existsByCpf(String cpf);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Empresa> findForUpdateByEmailCorporativoIgnoreCase(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Empresa> findForUpdateByHashRecuperacao(String hash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Empresa> findForUpdateById(Long id);

    @Query("select coalesce(c.versaoSessao, 0) from Empresa c where c.id = :id")
    Optional<Long> versaoDaSessao(Long id);
}
