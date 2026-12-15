package com.confisafe.backend.service;

import com.confisafe.backend.dto.EpiRequest;
import com.confisafe.backend.model.Epi;
import com.confisafe.backend.repository.EpiRepository;
import com.confisafe.backend.repository.FuncionarioRepository;
import com.confisafe.backend.security.ContaAtual;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class EpiService {

    @Autowired
    private ContaAtual contaAtual;

    @Autowired
    private EpiRepository epiRepository;

    @Autowired
    private FuncionarioRepository funcionarioRepository;

    public List<Epi> listarTodos() {
        return epiRepository.findAllByEmpresaId(contaAtual.empresaDaConta().getId());
    }

    public Epi criar(EpiRequest req) {
        Epi epi = new Epi();
        epi.setEmpresa(contaAtual.empresaDaConta());
        aplicarRequest(epi, req);
        return epiRepository.save(epi);
    }

    public Epi atualizar(Long id, EpiRequest req) {
        Epi epi = buscarDaEmpresa(id);
        aplicarRequest(epi, req);
        return epiRepository.save(epi);
    }

    public void excluir(Long id) {
        epiRepository.delete(buscarDaEmpresa(id));
    }

    /**
     * Agrega conformidade EPI por área com base nos dados dos funcionários.
     * Retorna lista de mapas prontos para serialização JSON.
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listarAreas() {
        var setores = funcionarioRepository.contarConformidadePorSetor(contaAtual.empresaDaConta().getId());
        List<Map<String, Object>> resultado = new ArrayList<>();
        int id = 1;
        for (var setor : setores) {
            long total = setor.getFuncionarios();
            long conformes = setor.getConformes();
            int percentual = (int) Math.round(conformes * 100.0 / total);
            resultado.add(Map.of(
                    "id", id++,
                    "nome", setor.getNome(),
                    "conformidade", percentual,
                    "funcionarios", total,
                    "conformes", conformes,
                    "alertas", total - conformes,
                    "status", percentual >= 90 ? "ok" : "warning"));
        }
        return resultado;
    }

    private Epi buscarDaEmpresa(Long id) {
        return epiRepository.findByIdAndEmpresaId(id, contaAtual.empresaDaConta().getId())
                .orElseThrow(() -> new IllegalArgumentException("EPI não encontrado: " + id));
    }

    private void aplicarRequest(Epi epi, EpiRequest req) {
        epi.setNome(req.getNome());
        epi.setImagem(req.getImagem());
        epi.setQuantidade(req.getQuantidade() != null ? req.getQuantidade() : 0);
        epi.setTotal(req.getTotal() != null ? req.getTotal() : 1);
    }
}
