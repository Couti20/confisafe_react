package com.confisafe.backend.service;

import com.confisafe.backend.dto.FuncionarioRequest;
import com.confisafe.backend.dto.FuncionarioResponse;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.repository.FiltrosRelatorio;
import com.confisafe.backend.repository.FuncionarioRepository;
import com.confisafe.backend.security.AcessoOperacional;
import com.confisafe.backend.security.EscopoOperacional;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class FuncionarioService {

    @Autowired
    private AcessoOperacional acesso;

    @Autowired
    private FuncionarioRepository repository;

    public List<FuncionarioResponse> listarTodos() {
        var escopo = acesso.consulta();
        return repository.findAllByEmpresaIdAndUnidade(escopo.empresaId(), escopo.unidade()).stream()
                .map(FuncionarioResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginaFuncionarios listarPagina(String busca, String status, String setor, String conformidade, int pagina, int tamanho) {
        var escopo = acesso.consulta();
        String termo = busca.strip().toLowerCase(Locale.ROOT);
        String padrao = "%" + termo.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        Specification<Funcionario> filtros = (root, query, cb) -> {
            var condicoes = new ArrayList<Predicate>();
            condicoes.add(escopo.filtro(root, cb));
            if (!termo.isEmpty()) {
                condicoes.add(cb.or(
                        cb.like(cb.lower(root.get("nome")), padrao, '!'),
                        cb.like(cb.lower(root.get("cargo")), padrao, '!'),
                        cb.like(cb.lower(root.get("area")), padrao, '!')));
            }
            if (!status.isEmpty()) {
                condicoes.add(cb.equal(root.get("status"),
                        Funcionario.StatusFuncionario.valueOf(status.toUpperCase(Locale.ROOT))));
            }
            if (!setor.isEmpty()) {
                condicoes.add(cb.equal(root.get("area"), setor));
            }
            if (!conformidade.isEmpty()) {
                condicoes.add(FiltrosRelatorio.conformidade(root, cb, conformidade));
            }
            return cb.and(condicoes.toArray(Predicate[]::new));
        };

        var resultado = repository.findAll(filtros, PageRequest.of(pagina - 1, tamanho,
                Sort.by(Sort.Direction.DESC, "id"))).map(FuncionarioResponse::from);

        return new PaginaFuncionarios(resultado.getContent(), resultado.getTotalElements(), resultado.getTotalPages());
    }

    public record PaginaFuncionarios(List<FuncionarioResponse> registros, long totalRegistros, int totalPaginas) {}

    public FuncionarioResponse buscarPorId(Long id) {
        Funcionario f = buscarNaUnidade(id, acesso.consulta());
        return FuncionarioResponse.from(f);
    }

    public FuncionarioResponse criar(FuncionarioRequest req) {
        Funcionario f = new Funcionario();
        var escopo = acesso.edicao();
        f.setEmpresa(escopo.empresa());
        f.setUnidade(escopo.unidade());
        aplicarRequest(f, req);
        return FuncionarioResponse.from(repository.save(f));
    }

    public FuncionarioResponse atualizar(Long id, FuncionarioRequest req) {
        Funcionario f = buscarNaUnidade(id, acesso.edicao());
        aplicarRequest(f, req);
        return FuncionarioResponse.from(repository.save(f));
    }

    public void excluir(Long id) {
        repository.delete(buscarNaUnidade(id, acesso.edicao()));
    }

    public FuncionarioResponse alternarStatus(Long id) {
        Funcionario f = buscarNaUnidade(id, acesso.edicao());
        f.setStatus(f.getStatus() == Funcionario.StatusFuncionario.ATIVO
                ? Funcionario.StatusFuncionario.BLOQUEADO
                : Funcionario.StatusFuncionario.ATIVO);
        return FuncionarioResponse.from(repository.save(f));
    }

    public Map<String, Long> estatisticas() {
        var escopo = acesso.consulta();
        return Map.of(
                "total", repository.countByEmpresaIdAndUnidade(escopo.empresaId(), escopo.unidade()),
                "ativos", repository.countByEmpresaIdAndUnidadeAndStatus(escopo.empresaId(), escopo.unidade(), Funcionario.StatusFuncionario.ATIVO),
                "bloqueados", repository.countByEmpresaIdAndUnidadeAndStatus(escopo.empresaId(), escopo.unidade(), Funcionario.StatusFuncionario.BLOQUEADO)
        );
    }

    private Funcionario buscarNaUnidade(Long id, EscopoOperacional escopo) {
        return repository.findByIdAndEmpresaIdAndUnidade(id, escopo.empresaId(), escopo.unidade())
                .orElseThrow(() -> new IllegalArgumentException("Funcionário não encontrado: " + id));
    }

    private void aplicarRequest(Funcionario f, FuncionarioRequest req) {
        f.setNome(req.getNome());
        f.setCargo(req.getCargo());
        f.setArea(req.getArea());
        f.setNivelAcesso(req.getNivelAcesso() != null ? req.getNivelAcesso() : "Nível 2");
        f.setStatus("BLOQUEADO".equalsIgnoreCase(req.getStatus())
                ? Funcionario.StatusFuncionario.BLOQUEADO
                : Funcionario.StatusFuncionario.ATIVO);
        f.setEpiCapacete(Boolean.TRUE.equals(req.getEpiCapacete()));
        f.setEpiOculos(Boolean.TRUE.equals(req.getEpiOculos()));
        f.setEpiLuvas(Boolean.TRUE.equals(req.getEpiLuvas()));
        f.setEpiMascara(Boolean.TRUE.equals(req.getEpiMascara()));
    }
}
