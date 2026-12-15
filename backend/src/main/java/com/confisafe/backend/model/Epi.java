package com.confisafe.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Min;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "epis", indexes = {
        @Index(name = "idx_epis_empresa", columnList = "empresa_id"),
        @Index(name = "idx_epis_empresa_unidade", columnList = "empresa_id, unidade_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Epi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id", updatable = false, foreignKey = @ForeignKey(name = "fk_epis_empresa"))
    private Empresa empresa;

    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unidade_id", updatable = false, foreignKey = @ForeignKey(name = "fk_epis_unidade"))
    private Unidade unidade;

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
