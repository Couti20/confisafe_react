package com.confisafe.backend.service;

import com.confisafe.backend.dto.EpiRequest;
import com.confisafe.backend.model.Epi;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.repository.EpiRepository;
import com.confisafe.backend.repository.FuncionarioRepository;
import com.confisafe.backend.security.AcessoOperacional;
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
    private AcessoOperacional acesso;

    @Autowired
    private EpiRepository epiRepository;

    @Autowired
    private FuncionarioRepository funcionarioRepository;

    public List<Epi> listarTodos() {
        var escopo = acesso.consulta();
        return epiRepository.findAllByEmpresaIdAndUnidade(escopo.empresaId(), escopo.unidade());
    }

    public Epi criar(EpiRequest req) {
        Epi epi = new Epi();
        var escopo = acesso.edicao();
        epi.setEmpresa(escopo.empresa());
        epi.setUnidade(escopo.unidade());
        aplicarRequest(epi, req);
        return epiRepository.save(epi);
    }

    public Epi atualizar(Long id, EpiRequest req) {
        Epi epi = buscarParaEdicao(id);
        aplicarRequest(epi, req);
        return epiRepository.save(epi);
    }

    public void excluir(Long id) {
        epiRepository.delete(buscarParaEdicao(id));
    }

    /**
     * Agrega conformidade EPI por área com base nos dados dos funcionários.
     * Retorna lista de mapas prontos para serialização JSON.
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listarAreas() {
        var escopo = acesso.consulta();
        var setores = funcionarioRepository.contarConformidadePorSetor(escopo.empresaId(), escopo.unidade(),
                Funcionario.MINIMO_EPIS_NAO_CONFORME);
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
                    "criticos", setor.getCriticos(),
                    "alertas", total - conformes,
                    "status", percentual >= 90 ? "ok" : "warning"));
        }
        return resultado;
    }

    private Epi buscarParaEdicao(Long id) {
        var escopo = acesso.edicao();
        return epiRepository.findByIdAndEmpresaIdAndUnidade(id, escopo.empresaId(), escopo.unidade())
                .orElseThrow(() -> new IllegalArgumentException("EPI não encontrado: " + id));
    }

    private void aplicarRequest(Epi epi, EpiRequest req) {
        epi.setNome(req.getNome());
        epi.setImagem(req.getImagem());
        epi.setQuantidade(req.getQuantidade() != null ? req.getQuantidade() : 0);
        epi.setTotal(req.getTotal() != null ? req.getTotal() : 1);
    }
}
