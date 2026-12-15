package com.confisafe.backend.repository;

import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.model.Unidade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

@Repository
public interface FuncionarioRepository extends JpaRepository<Funcionario, Long>, JpaSpecificationExecutor<Funcionario> {
    @Query("select distinct f.area from Funcionario f where f.empresa.id = :empresaId and (f.unidade = :unidade or (f.unidade is null and :unidade is null)) order by f.area")
    List<String> listarSetoresDaEmpresa(Long empresaId, Unidade unidade);

    @Query("""
            select f.area as nome, count(f) as funcionarios,
                   sum(case when f.epiCapacete = true and f.epiOculos = true
                                  and f.epiLuvas = true and f.epiMascara = true then 1 else 0 end) as conformes,
                   sum(case when (case when f.epiCapacete = true then 1 else 0 end
                                     + case when f.epiOculos = true then 1 else 0 end
                                     + case when f.epiLuvas = true then 1 else 0 end
                                     + case when f.epiMascara = true then 1 else 0 end)
                                  < :minimoNaoConforme then 1 else 0 end) as criticos
            from Funcionario f
            where f.empresa.id = :empresaId and (f.unidade = :unidade or (f.unidade is null and :unidade is null))
            group by f.area
            order by f.area
            """)
    List<ConformidadeSetor> contarConformidadePorSetor(Long empresaId, Unidade unidade, int minimoNaoConforme);

    interface ConformidadeSetor {
        String getNome();
        long getFuncionarios();
        long getConformes();
        long getCriticos();
    }

    List<Funcionario> findAllByEmpresaIdAndUnidade(Long empresaId, Unidade unidade);
    Optional<Funcionario> findByIdAndEmpresaIdAndUnidade(Long id, Long empresaId, Unidade unidade);
    long countByEmpresaIdAndUnidade(Long empresaId, Unidade unidade);
    long countByEmpresaIdAndUnidadeAndStatus(Long empresaId, Unidade unidade, Funcionario.StatusFuncionario status);
}
