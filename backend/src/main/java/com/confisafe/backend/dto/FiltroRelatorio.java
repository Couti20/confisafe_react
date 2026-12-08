package com.confisafe.backend.dto;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Locale;

public record FiltroRelatorio(String setor, String status, LocalDate de, LocalDate ate) {

    public static FiltroRelatorio validar(TipoRelatorio tipo, String setor, String status, LocalDate de, LocalDate ate) {
        String setorFiltrado = textoOuNulo(setor);
        String statusFiltrado = textoOuNulo(status);
        if (statusFiltrado != null) {
            statusFiltrado = statusFiltrado.toUpperCase(Locale.ROOT);
            if (!tipo.aceitaStatus(statusFiltrado)) {
                throw erro("Status inválido para este relatório.");
            }
        }
        if (setorFiltrado != null && (tipo == TipoRelatorio.TREINAMENTOS || setorFiltrado.length() > 255)) {
            throw erro("Setor inválido para este relatório.");
        }
        if (tipo == TipoRelatorio.EPIS && (de != null || ate != null)) {
            throw erro("O relatório de EPIs consulta os registros atuais.");
        }
        if (foraDoIntervalo(de) || foraDoIntervalo(ate)) {
            throw erro("Informe datas entre os anos 1 e 9999.");
        }
        if (de != null && ate != null && de.isAfter(ate)) {
            throw erro("A data inicial deve ser igual ou anterior à data final.");
        }
        return new FiltroRelatorio(setorFiltrado, statusFiltrado, de, ate);
    }

    private static boolean foraDoIntervalo(LocalDate data) {
        return data != null && (data.getYear() < 1 || data.getYear() > 9999);
    }

    private static String textoOuNulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.strip();
    }

    private static ResponseStatusException erro(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }
}
