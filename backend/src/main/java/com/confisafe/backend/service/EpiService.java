package com.confisafe.backend.service;

import com.confisafe.backend.dto.EpiRequest;
import com.confisafe.backend.model.Epi;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.repository.EpiRepository;
import com.confisafe.backend.repository.FuncionarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class EpiService {

    @Autowired
    private EpiRepository epiRepository;

    @Autowired
    private FuncionarioRepository funcionarioRepository;

    public List<Epi> listarTodos() {
        return epiRepository.findAll();
    }

    public Epi criar(EpiRequest req) {
        Epi epi = new Epi();
        aplicarRequest(epi, req);
        return epiRepository.save(epi);
    }

    public Epi atualizar(Long id, EpiRequest req) {
        Epi epi = epiRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("EPI não encontrado: " + id));
        aplicarRequest(epi, req);
        return epiRepository.save(epi);
    }

    public void excluir(Long id) {
        if (!epiRepository.existsById(id)) {
            throw new IllegalArgumentException("EPI não encontrado: " + id);
        }
        epiRepository.deleteById(id);
    }

    /**
     * Agrega conformidade EPI por área com base nos dados dos funcionários.
     * Retorna lista de mapas prontos para serialização JSON.
     */
    public List<Map<String, Object>> listarAreas() {
        List<Funcionario> funcionarios = funcionarioRepository.findAll();

        Map<String, List<Funcionario>> porArea = funcionarios.stream()
                .collect(Collectors.groupingBy(Funcionario::getArea));

        List<Map<String, Object>> resultado = new ArrayList<>();
        int idSeq = 1;
        for (Map.Entry<String, List<Funcionario>> entry : porArea.entrySet()) {
            String area = entry.getKey();
            List<Funcionario> lista = entry.getValue();
            long total = lista.size();
            long conformes = lista.stream()
                    .filter(f -> "conforme".equals(f.getStatusEpi())).count();
            long alertas = total - conformes;
            int conformidade = total == 0 ? 100 : (int) Math.round((conformes * 100.0) / total);

            resultado.add(Map.of(
                    "id", idSeq++,
                    "nome", area,
                    "conformidade", conformidade,
                    "funcionarios", total,
                    "conformes", conformes,
                    "alertas", alertas,
                    "status", conformidade >= 90 ? "ok" : "warning"
            ));
        }
        return resultado;
    }

    private void aplicarRequest(Epi epi, EpiRequest req) {
        epi.setNome(req.getNome());
        epi.setImagem(req.getImagem());
        epi.setQuantidade(req.getQuantidade() != null ? req.getQuantidade() : 0);
        epi.setTotal(req.getTotal() != null ? req.getTotal() : 1);
    }
}
