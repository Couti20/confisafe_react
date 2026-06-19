package com.confisafe.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class EpiRequest {

    @NotBlank(message = "Nome do EPI é obrigatório")
    private String nome;

    private String imagem;

    @Min(0)
    private Integer quantidade = 0;

    @Min(1)
    private Integer total = 1;
}
