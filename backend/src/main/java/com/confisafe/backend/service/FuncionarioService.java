package com.confisafe.backend.service;

import com.confisafe.backend.dto.FuncionarioRequest;
import com.confisafe.backend.dto.FuncionarioResponse;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.repository.FuncionarioRepository;
import com.confisafe.backend.security.ContaAtual;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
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
