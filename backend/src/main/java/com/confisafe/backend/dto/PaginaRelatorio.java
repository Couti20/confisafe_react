package com.confisafe.backend.dto;

import java.util.List;

public record PaginaRelatorio(
        List<String> colunas,
        List<List<String>> registros,
        long totalRegistros,
        int pagina,
        int totalPaginas
) {}
