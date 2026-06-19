package com.confisafe.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PerfilRequest {

    @NotBlank(message = "Nome é obrigatório")
    private String nomeCompleto;

    private String telefone;
    private String ramal;
    private String departamento;
}
