package com.confisafe.backend.service;

import com.confisafe.backend.dto.FuncionarioRequest;
import com.confisafe.backend.dto.FuncionarioResponse;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.repository.FuncionarioRepository;
import com.confisafe.backend.security.ContaAtual;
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
    private ContaAtual contaAtual;

    @Autowired
    private FuncionarioRepository repository;

    public List<FuncionarioResponse> listarTodos() {
        return repository.findAllByEmpresaId(contaAtual.empresaDaConta().getId()).stream()
                .map(FuncionarioResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginaFuncionarios listarPagina(String busca, String status, String setor, int pagina, int tamanho) {
        Long empresaId = contaAtual.empresaDaConta().getId();
        String termo = busca.strip().toLowerCase(Locale.ROOT);
        String padrao = "%" + termo.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        Specification<Funcionario> filtros = (root, query, cb) -> {
            var condicoes = new ArrayList<Predicate>();
            condicoes.add(cb.equal(root.get("empresa").get("id"), empresaId));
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
            return cb.and(condicoes.toArray(Predicate[]::new));
        };

        var resultado = repository.findAll(filtros, PageRequest.of(pagina - 1, tamanho,
                Sort.by(Sort.Direction.DESC, "id"))).map(FuncionarioResponse::from);

        return new PaginaFuncionarios(resultado.getContent(), resultado.getTotalElements(), resultado.getTotalPages());
    }

    public record PaginaFuncionarios(List<FuncionarioResponse> registros, long totalRegistros, int totalPaginas) {}

    public FuncionarioResponse buscarPorId(Long id) {
        Funcionario f = buscarDaEmpresa(id);
        return FuncionarioResponse.from(f);
    }

    public FuncionarioResponse criar(FuncionarioRequest req) {
        Funcionario f = new Funcionario();
        f.setEmpresa(contaAtual.empresaDaConta());
        aplicarRequest(f, req);
        return FuncionarioResponse.from(repository.save(f));
    }

    public FuncionarioResponse atualizar(Long id, FuncionarioRequest req) {
        Funcionario f = buscarDaEmpresa(id);
        aplicarRequest(f, req);
        return FuncionarioResponse.from(repository.save(f));
    }

    public void excluir(Long id) {
        repository.delete(buscarDaEmpresa(id));
    }

    public FuncionarioResponse alternarStatus(Long id) {
        Funcionario f = buscarDaEmpresa(id);
        f.setStatus(f.getStatus() == Funcionario.StatusFuncionario.ATIVO
                ? Funcionario.StatusFuncionario.BLOQUEADO
                : Funcionario.StatusFuncionario.ATIVO);
        return FuncionarioResponse.from(repository.save(f));
    }

    public Map<String, Long> estatisticas() {
        Long empresaId = contaAtual.empresaDaConta().getId();
        return Map.of(
                "total", repository.countByEmpresaId(empresaId),
                "ativos", repository.countByEmpresaIdAndStatus(empresaId, Funcionario.StatusFuncionario.ATIVO),
                "bloqueados", repository.countByEmpresaIdAndStatus(empresaId, Funcionario.StatusFuncionario.BLOQUEADO)
        );
    }

    private Funcionario buscarDaEmpresa(Long id) {
        return repository.findByIdAndEmpresaId(id, contaAtual.empresaDaConta().getId())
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
