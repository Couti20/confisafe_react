package com.confisafe.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TreinamentoRequest {

    @NotBlank(message = "Nome do funcionário é obrigatório")
    private String funcionarioNome;

    @NotBlank(message = "Cargo é obrigatório")
    private String funcionarioCargo;

    @NotBlank(message = "Curso é obrigatório")
    private String curso;

    /** Formato: yyyy-MM-dd */
    private String dataConclusao;

    /** Formato: yyyy-MM-dd */
    private String validade;

    private String status = "VALIDO";
}
