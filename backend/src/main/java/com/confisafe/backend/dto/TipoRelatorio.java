package com.confisafe.backend.dto;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

public enum TipoRelatorio {
    FUNCIONARIOS("funcionarios", List.of("Funcionário", "Cargo", "Setor", "Nível de acesso", "Status", "Cadastro"),
            Set.of("ATIVO", "BLOQUEADO")),
    EPIS("epis", List.of("Funcionário", "Cargo", "Setor", "Capacete", "Óculos", "Luvas", "Máscara", "Conformidade"),
            Set.of("CONFORME", "NAO_CONFORME", "CRITICO")),
    TREINAMENTOS("treinamentos", List.of("Funcionário", "Cargo", "Curso", "Conclusão", "Validade", "Status"),
            Set.of("VALIDO", "VENCENDO", "VENCIDO"));

    private final String codigo;
    private final List<String> colunas;
    private final Set<String> status;

    TipoRelatorio(String codigo, List<String> colunas, Set<String> status) {
        this.codigo = codigo;
        this.colunas = colunas;
        this.status = status;
    }

    public static TipoRelatorio peloCodigo(String codigo) {
        for (TipoRelatorio tipo : values()) {
            if (tipo.codigo.equals(codigo)) return tipo;
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Relatório não encontrado.");
    }

    public List<String> colunas() {
        return colunas;
    }

    public String nomeArquivo() {
        return "confisafe-" + codigo + ".csv";
    }

    public boolean aceitaStatus(String valor) {
        return status.contains(valor);
    }
}
