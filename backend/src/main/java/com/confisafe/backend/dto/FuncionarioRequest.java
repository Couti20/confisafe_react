package com.confisafe.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FuncionarioRequest {

    @NotBlank(message = "Nome é obrigatório")
    private String nome;

    @NotBlank(message = "Cargo é obrigatório")
    private String cargo;

    @NotBlank(message = "Área é obrigatória")
    private String area;

    private String nivelAcesso = "Nível 2";
    private String status = "ATIVO";

    // Conformidade EPI
    private Boolean epiCapacete = false;
    private Boolean epiOculos = false;
    private Boolean epiLuvas = false;
    private Boolean epiMascara = false;
}
