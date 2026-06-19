package com.confisafe.backend.service;

import com.confisafe.backend.dto.TreinamentoRequest;
import com.confisafe.backend.model.TreinamentoRegistro;
import com.confisafe.backend.repository.TreinamentoRegistroRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class TreinamentoService {

    @Autowired
    private TreinamentoRegistroRepository repository;

    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_LOCAL_DATE;

    public List<TreinamentoRegistro> listarTodos() {
        List<TreinamentoRegistro> lista = repository.findAll();
        lista.forEach(this::recalcularStatus);
        return lista;
    }

    public TreinamentoRegistro criar(TreinamentoRequest req) {
        TreinamentoRegistro t = new TreinamentoRegistro();
        aplicarRequest(t, req);
        recalcularStatus(t);
        return repository.save(t);
    }

    public void excluir(Long id) {
        if (!repository.existsById(id)) {
            throw new IllegalArgumentException("Treinamento não encontrado: " + id);
        }
        repository.deleteById(id);
    }

    public Map<String, Long> estatisticas() {
        repository.findAll().forEach(this::recalcularStatus);
        return Map.of(
                "total", repository.count(),
                "validos", repository.countByStatus(TreinamentoRegistro.StatusTreinamento.VALIDO),
                "vencendo", repository.countByStatus(TreinamentoRegistro.StatusTreinamento.VENCENDO),
                "vencidos", repository.countByStatus(TreinamentoRegistro.StatusTreinamento.VENCIDO)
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
        if (novoStatus != t.getStatus()) {
            t.setStatus(novoStatus);
            repository.save(t);
        }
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
