package com.confisafe.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "cameras", indexes = @Index(name = "idx_cameras_empresa", columnList = "empresa_id"))
@Getter
@Setter
public class Camera {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "empresa_id", nullable = false, updatable = false,
                foreignKey = @ForeignKey(name = "fk_cameras_empresa"))
    private Empresa empresa;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(nullable = false, length = 120)
    private String setor;

    @Column(nullable = false, length = 512)
    private String endereco;

    @Column(nullable = false)
    private boolean monitorarEpi;

    @Column(nullable = false)
    private boolean alertas;
}
