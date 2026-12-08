package com.confisafe.backend.service;

import com.confisafe.backend.dto.TreinamentoRequest;
import com.confisafe.backend.model.TreinamentoRegistro;
import com.confisafe.backend.repository.TreinamentoRegistroRepository;
import com.confisafe.backend.security.ContaAtual;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class TreinamentoService {

    @Autowired
    private ContaAtual contaAtual;

    @Autowired
    private TreinamentoRegistroRepository repository;

    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_LOCAL_DATE;

    public List<TreinamentoRegistro> listarTodos() {
        List<TreinamentoRegistro> lista = repository.findAllByEmpresaId(contaAtual.empresaDaConta().getId());
        lista.forEach(this::recalcularStatus);
        return lista;
    }

    public TreinamentoRegistro criar(TreinamentoRequest req) {
        TreinamentoRegistro t = new TreinamentoRegistro();
        t.setEmpresa(contaAtual.empresaDaConta());
        aplicarRequest(t, req);
        recalcularStatus(t);
        return repository.save(t);
    }

    public void excluir(Long id) {
        TreinamentoRegistro treinamento = repository.findByIdAndEmpresaId(id, contaAtual.empresaDaConta().getId())
                .orElseThrow(() -> new IllegalArgumentException("Treinamento não encontrado: " + id));
        repository.delete(treinamento);
    }

    public Map<String, Long> estatisticas() {
        Long empresaId = contaAtual.empresaDaConta().getId();
        repository.findAllByEmpresaId(empresaId).forEach(this::recalcularStatus);
        return Map.of(
                "total", repository.countByEmpresaId(empresaId),
                "validos", repository.countByEmpresaIdAndStatus(empresaId, TreinamentoRegistro.StatusTreinamento.VALIDO),
                "vencendo", repository.countByEmpresaIdAndStatus(empresaId, TreinamentoRegistro.StatusTreinamento.VENCENDO),
                "vencidos", repository.countByEmpresaIdAndStatus(empresaId, TreinamentoRegistro.StatusTreinamento.VENCIDO)
        );
    }

    // Recalcula status com base na data de validade e persiste se mudou
    private void recalcularStatus(TreinamentoRegistro t) {
        if (t.getValidade() == null) return;
        LocalDate hoje = LocalDate.now();
        TreinamentoRegistro.StatusTreinamento novoStatus;
        if (t.getValidade().isBefore(hoje)) {
            novoStatus = TreinamentoRegistro.StatusTreinamento.VENCIDO;
        } else if (t.getValidade().isBefore(hoje.plusDays(30))) {
            novoStatus = TreinamentoRegistro.StatusTreinamento.VENCENDO;
        } else {
            novoStatus = TreinamentoRegistro.StatusTreinamento.VALIDO;
        }
        t.setStatus(novoStatus);
    }

    private void aplicarRequest(TreinamentoRegistro t, TreinamentoRequest req) {
        t.setFuncionarioNome(req.getFuncionarioNome());
        t.setFuncionarioCargo(req.getFuncionarioCargo());
        t.setCurso(req.getCurso());
        if (req.getDataConclusao() != null && !req.getDataConclusao().isBlank()) {
            t.setDataConclusao(LocalDate.parse(req.getDataConclusao(), ISO));
        }
        if (req.getValidade() != null && !req.getValidade().isBlank()) {
            t.setValidade(LocalDate.parse(req.getValidade(), ISO));
        }
        try {
            t.setStatus(TreinamentoRegistro.StatusTreinamento.valueOf(req.getStatus().toUpperCase()));
        } catch (Exception e) {
            t.setStatus(TreinamentoRegistro.StatusTreinamento.VALIDO);
        }
    }
}
