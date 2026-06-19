package com.confisafe.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Min;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "epis")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Epi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Nome do EPI é obrigatório")
    @Column(nullable = false)
    private String nome;

    /** Emoji ou código de imagem para exibição no frontend */
    @Column
    private String imagem;

    @Min(0)
    @Column(nullable = false)
    private Integer quantidade = 0;

    @Min(0)
    @Column(nullable = false)
    private Integer total = 0;

    /** Taxa de uso calculada: (quantidade / total) * 100 */
    @Transient
    public int getTaxaUso() {
        if (total == null || total == 0) return 0;
        return (int) Math.round((quantidade * 100.0) / total);
    }
}
