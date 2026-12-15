package com.confisafe.backend.service;

import com.confisafe.backend.dto.TreinamentoRequest;
import com.confisafe.backend.model.TreinamentoRegistro;
import com.confisafe.backend.repository.TreinamentoRegistroRepository;
import com.confisafe.backend.security.AcessoOperacional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class TreinamentoService {

    @Autowired
    private AcessoOperacional acesso;

    @Autowired
    private TreinamentoRegistroRepository repository;

    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_LOCAL_DATE;

    @Transactional(readOnly = true)
    public List<TreinamentoRegistro> listarTodos() {
        var escopo = acesso.consulta();
        List<TreinamentoRegistro> lista = repository.findAllByEmpresaIdAndUnidade(escopo.empresaId(), escopo.unidade());
        lista.forEach(this::recalcularStatus);
        return lista;
    }

    public TreinamentoRegistro criar(TreinamentoRequest req) {
        TreinamentoRegistro t = new TreinamentoRegistro();
        var escopo = acesso.edicao();
        t.setEmpresa(escopo.empresa());
        t.setUnidade(escopo.unidade());
        aplicarRequest(t, req);
        recalcularStatus(t);
        return repository.save(t);
    }

    public void excluir(Long id) {
        var escopo = acesso.edicao();
        TreinamentoRegistro treinamento = repository.findByIdAndEmpresaIdAndUnidade(id, escopo.empresaId(), escopo.unidade())
                .orElseThrow(() -> new IllegalArgumentException("Treinamento não encontrado: " + id));
        repository.delete(treinamento);
    }

    @Transactional(readOnly = true)
    public Map<String, Long> estatisticas() {
        var escopo = acesso.consulta();
        var registros = repository.findAllByEmpresaIdAndUnidade(escopo.empresaId(), escopo.unidade());
        var contagem = new EnumMap<TreinamentoRegistro.StatusTreinamento, Long>(TreinamentoRegistro.StatusTreinamento.class);
        LocalDate hoje = LocalDate.now();
        registros.forEach(registro -> contagem.merge(registro.statusNaData(hoje), 1L, Long::sum));
        return Map.of(
                "total", (long) registros.size(),
                "validos", contagem.getOrDefault(TreinamentoRegistro.StatusTreinamento.VALIDO, 0L),
                "vencendo", contagem.getOrDefault(TreinamentoRegistro.StatusTreinamento.VENCENDO, 0L),
                "vencidos", contagem.getOrDefault(TreinamentoRegistro.StatusTreinamento.VENCIDO, 0L)
        );
    }

    private void recalcularStatus(TreinamentoRegistro t) {
        t.setStatus(t.statusNaData(LocalDate.now()));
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
