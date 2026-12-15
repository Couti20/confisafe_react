package com.confisafe.backend.controller;

import com.confisafe.backend.model.Epi;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.model.Usuario;
import com.confisafe.backend.repository.EmpresaRepository;
import com.confisafe.backend.repository.EpiRepository;
import com.confisafe.backend.repository.FuncionarioRepository;
import com.confisafe.backend.repository.UsuarioRepository;
import com.confisafe.backend.security.AcessoOperacional;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.RequestBuilder;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:confisafe-isolamento;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false",
        "jwt.secret=confisafe-isolamento-test-key-only-do-not-use-in-production"
})
@AutoConfigureMockMvc
class IsolamentoEmpresaTest {

    private static final String UNIDADE = AcessoOperacional.CABECALHO_UNIDADE;
    private static final String FUNCIONARIOS = "/api/funcionarios";
    private static final String EPIS = "/api/epis";
    private static final String TREINAMENTOS = "/api/treinamentos";
    private static final String SENHA_EMPRESA = "SenhaEmpresa1";
    private static final String SENHA_USUARIO = "SenhaUsuario1";

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper json;
    @Autowired private EmpresaRepository empresas;
    @Autowired private UsuarioRepository usuarios;
    @Autowired private EpiRepository epis;
    @Autowired private FuncionarioRepository funcionarios;
    @Autowired private PasswordEncoder passwordEncoder;

    private String emailEmpresaA;
    private String tokenA;
    private String tokenB;

    @BeforeEach
    void cadastrarEmpresas() throws Exception {
        emailEmpresaA = cadastrarEmpresa();
        tokenA = entrar(emailEmpresaA, SENHA_EMPRESA);
        tokenB = entrar(cadastrarEmpresa(), SENHA_EMPRESA);
    }

    @Test
    void funcionariosEAreasSaoConsultadosSomenteNaEmpresaDaConta() throws Exception {
        long funcionarioA = criar(FUNCIONARIOS, tokenA, Map.of("nome", "Equipe A", "cargo", "Operador", "area", "Área A"));
        long funcionarioB = criar(FUNCIONARIOS, tokenB, Map.of("nome", "Equipe B", "cargo", "Operador", "area", "Área B"));

        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(funcionarioA));
        mvc.perform(get(FUNCIONARIOS + "/estatisticas").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.ativos").value(1));
        mvc.perform(get(EPIS + "/areas").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].nome").value("Área A"));

        String pathB = FUNCIONARIOS + "/" + funcionarioB;
        mvc.perform(get(pathB).header(HttpHeaders.AUTHORIZATION, tokenA)).andExpect(status().isNotFound());
        mvc.perform(put(pathB).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(Map.of("nome", "Outro nome", "cargo", "Operador", "area", "Área A"))))
                .andExpect(status().isNotFound());
        mvc.perform(patch(pathB + "/status").header(HttpHeaders.AUTHORIZATION, tokenA)).andExpect(status().isNotFound());
        mvc.perform(delete(pathB).header(HttpHeaders.AUTHORIZATION, tokenA)).andExpect(status().isNotFound());
        mvc.perform(get(pathB).header(HttpHeaders.AUTHORIZATION, tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Equipe B"))
                .andExpect(jsonPath("$.status").value("ativo"));
        mvc.perform(patch(pathB + "/status").header(HttpHeaders.AUTHORIZATION, tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("bloqueado"));
    }

    @Test
    void episSaoIsoladosERegistrosSemVinculoSaoPreservados() throws Exception {
        Epi legado = new Epi();
        legado.setNome("EPI antigo");
        long idLegado = epis.save(legado).getId();

        long epiB = criar(EPIS, tokenB, Map.of("nome", "Capacete B"));
        Long empresaB = epis.findById(epiB).orElseThrow().getEmpresa().getId();
        long epiA = criar(EPIS, tokenA, Map.of("nome", "Capacete A", "empresaId", empresaB.toString()));
        mvc.perform(get(EPIS).header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(epiA))
                .andExpect(jsonPath("$[0].empresa").doesNotExist());

        String pathB = EPIS + "/" + epiB;
        mvc.perform(put(pathB).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .contentType(MediaType.APPLICATION_JSON).content("{\"nome\":\"Outro nome\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(delete(pathB).header(HttpHeaders.AUTHORIZATION, tokenA)).andExpect(status().isNotFound());
        mvc.perform(delete(EPIS + "/" + idLegado).header(HttpHeaders.AUTHORIZATION, tokenA)).andExpect(status().isNotFound());
        mvc.perform(get(EPIS).header(HttpHeaders.AUTHORIZATION, tokenB))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].nome").value("Capacete B"));
        assertThat(epis.findById(idLegado)).isPresent();
    }

    @Test
    void treinamentosEEstatisticasSeguemAMesmaEmpresa() throws Exception {
        long treinamentoA = criar(TREINAMENTOS, tokenA,
                Map.of("funcionarioNome", "Equipe A", "funcionarioCargo", "Operador", "curso", "NR-33", "validade", "2000-01-01"));
        long treinamentoB = criar(TREINAMENTOS, tokenB,
                Map.of("funcionarioNome", "Equipe B", "funcionarioCargo", "Operador", "curso", "NR-33"));

        mvc.perform(get(TREINAMENTOS).header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(treinamentoA))
                .andExpect(jsonPath("$[0].status").value("VENCIDO"));
        mvc.perform(get(TREINAMENTOS + "/estatisticas").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.vencidos").value(1));
        mvc.perform(delete(TREINAMENTOS + "/" + treinamentoB).header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isNotFound());
        mvc.perform(delete(TREINAMENTOS + "/" + treinamentoB).header(HttpHeaders.AUTHORIZATION, tokenB))
                .andExpect(status().isNoContent());
    }

    @Test
    void perfilEPermissoesUsamOTipoDaContaEOSeuVinculoAtual() throws Exception {
        criar(EPIS, tokenA, Map.of("nome", "Capacete A"));
        long epiB = criar(EPIS, tokenB, Map.of("nome", "Capacete B"));

        Usuario usuario = new Usuario();
        usuario.setNomeCompleto("Perfil individual");
        usuario.setEmail(emailEmpresaA);
        usuario.setSenha(passwordEncoder.encode(SENHA_USUARIO));
        usuario = usuarios.save(usuario);
        String tokenUsuario = entrar(emailEmpresaA, SENHA_USUARIO);

        mvc.perform(get("/api/perfil").header(HttpHeaders.AUTHORIZATION, tokenUsuario))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nomeCompleto").value("Perfil individual"));
        mvc.perform(get(EPIS).header(HttpHeaders.AUTHORIZATION, tokenUsuario)).andExpect(status().isForbidden());

        var registroB = epis.findById(epiB).orElseThrow();
        usuario.setEmpresa(empresas.findById(registroB.getEmpresa().getId()).orElseThrow());
        usuarios.save(usuario);

        mvc.perform(get(EPIS).header(HttpHeaders.AUTHORIZATION, tokenUsuario))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(epiB));

        usuario.setEmpresa(null);
        usuarios.save(usuario);
        mvc.perform(get(EPIS).header(HttpHeaders.AUTHORIZATION, tokenUsuario)).andExpect(status().isForbidden());
    }

    @Test
    void relatorioDeFuncionariosPaginaEExportaSomenteAConsultaDaEmpresa() throws Exception {
        String setor = "Área \"Alfa\"; Operações";
        criar(FUNCIONARIOS, tokenA, Map.of("nome", "Ana Silva", "cargo", "Operadora", "area", setor));
        criar(FUNCIONARIOS, tokenA, Map.of("nome", "Bruno Costa", "cargo", "=Rótulo", "area", setor));
        criar(FUNCIONARIOS, tokenA, Map.of("nome", "Carla Souza", "cargo", "Técnica", "area", setor, "status", "BLOQUEADO"));
        criar(FUNCIONARIOS, tokenB, Map.of("nome", "Funcionário de outra empresa", "cargo", "Operador", "area", setor));
        criar(FUNCIONARIOS, tokenB, Map.of("nome", "Equipe B", "cargo", "Operador", "area", "Setor exclusivo B"));

        String path = "/api/relatorios/funcionarios";
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .param("setor", setor).param("status", "ATIVO").param("tamanho", "1"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store"))
                .andExpect(jsonPath("$.registros.length()").value(1))
                .andExpect(jsonPath("$.registros[0][0]").value("Bruno Costa"))
                .andExpect(jsonPath("$.totalRegistros").value(2))
                .andExpect(jsonPath("$.totalPaginas").value(2));
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .param("setor", setor).param("status", "ATIVO").param("tamanho", "1").param("pagina", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.registros[0][0]").value("Ana Silva"));

        String csv = mvc.perform(get(path + "/csv").header(HttpHeaders.AUTHORIZATION, tokenA)
                    .param("setor", setor).param("status", "ATIVO").param("tamanho", "1"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"confisafe-funcionarios.csv\""))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(csv).startsWith("\uFEFF")
                .contains("Ana Silva", "Bruno Costa", "'=Rótulo", "Área \"\"Alfa\"\"; Operações")
                .doesNotContain("Carla Souza", "Funcionário de outra empresa");
        mvc.perform(get("/api/relatorios/setores").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0]").value(setor));
        mvc.perform(get(path + "/csv")).andExpect(status().isUnauthorized());
    }

    @Test
    void relatorioDeEpisUsaAsConferenciasDoFuncionario() throws Exception {
        criar(FUNCIONARIOS, tokenA, Map.of("nome", "Equipe conforme", "cargo", "Operador", "area", "Setor A",
                "epiCapacete", "true", "epiOculos", "true", "epiLuvas", "true", "epiMascara", "true"));
        criar(FUNCIONARIOS, tokenA, Map.of("nome", "Equipe não conforme", "cargo", "Operador", "area", "Setor A",
                "epiCapacete", "true", "epiOculos", "true"));
        criar(FUNCIONARIOS, tokenA, Map.of("nome", "Equipe crítica", "cargo", "Operador", "area", "Setor A",
                "epiCapacete", "true"));
        criar(FUNCIONARIOS, tokenB, Map.of("nome", "Equipe externa", "cargo", "Operador", "area", "Setor A"));

        String path = "/api/relatorios/epis";
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA).param("status", "NAO_CONFORME"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.registros[0][0]").value("Equipe não conforme"))
                .andExpect(jsonPath("$.registros[0][3]").value("Registrado"))
                .andExpect(jsonPath("$.registros[0][5]").value("Pendente"));
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA).param("status", "CRITICO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.registros[0][0]").value("Equipe crítica"));
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA).param("de", "2026-01-01"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void relatorioDeTreinamentosFiltraPelaConclusaoECalculaValidade() throws Exception {
        LocalDate hoje = LocalDate.now();
        criar(TREINAMENTOS, tokenA, Map.of("funcionarioNome", "Treinamento vencido", "funcionarioCargo", "Operador",
                "curso", "NR-33", "dataConclusao", "2020-10-01", "validade", "2020-11-01"));
        criar(TREINAMENTOS, tokenA, Map.of("funcionarioNome", "Treinamento a vencer", "funcionarioCargo", "Operador",
                "curso", "NR-33", "dataConclusao", hoje.toString(), "validade", hoje.plusDays(10).toString()));
        criar(TREINAMENTOS, tokenA, Map.of("funcionarioNome", "Treinamento válido", "funcionarioCargo", "Operador",
                "curso", "NR-33", "dataConclusao", hoje.toString(), "validade", hoje.plusDays(60).toString()));
        criar(TREINAMENTOS, tokenB, Map.of("funcionarioNome", "Treinamento externo", "funcionarioCargo", "Operador",
                "curso", "NR-33", "dataConclusao", hoje.toString(), "validade", hoje.plusDays(10).toString()));

        String path = "/api/relatorios/treinamentos";
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .param("de", hoje.toString()).param("ate", hoje.toString()).param("status", "VENCENDO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.registros[0][0]").value("Treinamento a vencer"))
                .andExpect(jsonPath("$.registros[0][5]").value("A vencer"));
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .param("de", "2025-12-01").param("ate", "2025-01-01"))
                .andExpect(status().isBadRequest());
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA).param("tamanho", "101"))
                .andExpect(status().isBadRequest());
        mvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, tokenA).param("de", "amanhã"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void perfilMantemRamalEValidaTelefoneDaEmpresa() throws Exception {
        mvc.perform(put("/api/perfil").header(HttpHeaders.AUTHORIZATION, tokenA)
                    .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
                            "nomeCompleto", "Responsável pela equipe",
                            "departamento", "Operações e Segurança",
                            "telefone", "+55 11 4000 1234", "ramal", "3210"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ramal").value("3210"))
                .andExpect(jsonPath("$.departamento").value("Operações e Segurança"));
        mvc.perform(get("/api/perfil").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.telefone").value("+55 11 4000 1234"))
                .andExpect(jsonPath("$.ramal").value("3210"));
        mvc.perform(put("/api/perfil").header(HttpHeaders.AUTHORIZATION, tokenA)
                    .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
                            "nomeCompleto", "Nome que não será gravado", "telefone", ""))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").value("Informe o telefone da empresa com até 32 caracteres."));
        mvc.perform(get("/api/perfil").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(jsonPath("$.nomeCompleto").value("Responsável pela equipe"));
    }

    @Test
    void consultaPaginadaFiltraMilRegistrosESeparaEmpresas() throws Exception {
        var empresa = empresas.findByEmailCorporativo(emailEmpresaA).orElseThrow();
        funcionarios.saveAll(IntStream.rangeClosed(1, 1000).mapToObj(i -> {
            Funcionario funcionario = new Funcionario();
            funcionario.setEmpresa(empresa);
            funcionario.setNome("Funcionário " + i);
            funcionario.setCargo(i == 1000 ? "Técnico 100%_especial" : "Operador");
            funcionario.setArea(i <= 500 ? "Produção" : "Manutenção");
            if (i > 500) funcionario.setStatus(Funcionario.StatusFuncionario.BLOQUEADO);
            if (i == 999) {
                funcionario.setEpiCapacete(true);
                funcionario.setEpiOculos(true);
            }
            if (i == 1000) {
                funcionario.setEpiCapacete(true);
                funcionario.setEpiOculos(true);
                funcionario.setEpiLuvas(true);
                funcionario.setEpiMascara(true);
            }
            return funcionario;
        }).toList());
        criar(FUNCIONARIOS, tokenB, Map.of("nome", "Outra empresa", "cargo", "Técnico 100%_especial", "area", "Manutenção"));

        String caminho = FUNCIONARIOS + "/pagina";
        mvc.perform(get(caminho).header(HttpHeaders.AUTHORIZATION, tokenA).param("pagina", "50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.registros.length()").value(20))
                .andExpect(jsonPath("$.totalRegistros").value(1000))
                .andExpect(jsonPath("$.totalPaginas").value(50))
                .andExpect(jsonPath("$.registros[0].nome").value("Funcionário 20"));
        mvc.perform(get(caminho).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .param("busca", "  TÉCNICO 100%_  ").param("status", "bloqueado").param("setor", "Manutenção"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.registros[0].nome").value("Funcionário 1000"));
        mvc.perform(get(caminho).header(HttpHeaders.AUTHORIZATION, tokenA).param("busca", "_"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1));
        mvc.perform(get(caminho).header(HttpHeaders.AUTHORIZATION, tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1));
        mvc.perform(get(caminho).header(HttpHeaders.AUTHORIZATION, tokenA).param("tamanho", "101"))
                .andExpect(status().isBadRequest());
        mvc.perform(get(caminho).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .param("conformidade", "CRITICO").param("setor", "Manutenção"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(498))
                .andExpect(jsonPath("$.registros[0].statusEpi").value("critico"));
        mvc.perform(get(caminho).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .param("conformidade", "NAO_CONFORME"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.registros[0].nome").value("Funcionário 999"));
        mvc.perform(get(caminho).header(HttpHeaders.AUTHORIZATION, tokenA).param("conformidade", "outro"))
                .andExpect(status().isBadRequest());
        mvc.perform(get(EPIS + "/areas").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Manutenção"))
                .andExpect(jsonPath("$[0].funcionarios").value(500))
                .andExpect(jsonPath("$[0].conformes").value(1))
                .andExpect(jsonPath("$[0].criticos").value(498))
                .andExpect(jsonPath("$[0].alertas").value(499));
    }

    @Test
    void unidadesSeparamPainelFuncionariosEpisTreinamentosERelatorios() throws Exception {
        long unidade = criarUnidade(tokenA, "Filial Norte");
        long outraEmpresa = criarUnidade(tokenB, "Filial Norte");

        long matriz = criar(FUNCIONARIOS, tokenA, Map.of("nome", "Equipe Matriz", "cargo", "Operador", "area", "Setor Matriz"));
        long filial = criarNaUnidade(FUNCIONARIOS, tokenA, unidade,
                Map.of("nome", "Equipe Filial", "cargo", "Operador", "area", "Setor Filial"));
        long epi = criarNaUnidade(EPIS, tokenA, unidade, Map.of("nome", "Capacete da filial"));
        long treinamento = criarNaUnidade(TREINAMENTOS, tokenA, unidade, Map.of(
                "funcionarioNome", "Equipe Filial", "funcionarioCargo", "Operador", "curso", "Curso da filial"));
        criar(TREINAMENTOS, tokenA, Map.of(
                "funcionarioNome", "Equipe Matriz", "funcionarioCargo", "Operador", "curso", "Curso da matriz"));

        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(matriz));
        mvc.perform(get(FUNCIONARIOS + "/pagina").header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.registros[0].id").value(filial));
        mvc.perform(get(FUNCIONARIOS + "/estatisticas").header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(jsonPath("$.total").value(1));
        mvc.perform(get(EPIS + "/areas").header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].nome").value("Setor Filial"))
                .andExpect(jsonPath("$[0].criticos").value(1));
        mvc.perform(get(FUNCIONARIOS + "/pagina").header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade)
                    .param("conformidade", "CRITICO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.registros[0].id").value(filial));
        mvc.perform(get(EPIS).header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(epi));
        mvc.perform(get(TREINAMENTOS).header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(treinamento));
        mvc.perform(get(TREINAMENTOS + "/estatisticas").header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(jsonPath("$.total").value(1));

        mvc.perform(get("/api/relatorios/setores").header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(jsonPath("$[0]").value("Setor Filial"));
        mvc.perform(get("/api/relatorios/treinamentos").header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(jsonPath("$.registros[0][2]").value("Curso da filial"))
                .andExpect(jsonPath("$.totalRegistros").value(1));
        String csv = mvc.perform(get("/api/relatorios/funcionarios/csv")
                        .header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(csv).contains("Equipe Filial").doesNotContain("Equipe Matriz");

        mvc.perform(get(FUNCIONARIOS + "/" + matriz).header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade))
                .andExpect(status().isNotFound());
        mvc.perform(patch(FUNCIONARIOS + "/" + filial + "/status").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isNotFound());
        mvc.perform(delete(EPIS + "/" + epi).header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isNotFound());
        mvc.perform(delete(TREINAMENTOS + "/" + treinamento).header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isNotFound());
        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, outraEmpresa))
                .andExpect(status().isForbidden());
        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, unidade, outraEmpresa))
                .andExpect(status().isBadRequest());
    }

    @Test
    void perfilDeConsultaBloqueiaEscritaEExportacaoEAtribuicaoValeNaMesmaSessao() throws Exception {
        long norte = criarUnidade(tokenA, "Norte");
        long sul = criarUnidade(tokenA, "Sul");
        long outro = criarUnidade(tokenB, "Unidade externa");
        String email = UUID.randomUUID() + "@example.com";
        var usuario = respostaJson(post("/api/acesso/usuarios").header(HttpHeaders.AUTHORIZATION, tokenA)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
                        "nome", "Usuária da filial", "email", email, "senha", SENHA_USUARIO,
                        "unidadeId", norte, "perfil", "CONSULTA"))), 201);
        assertThat(usuario.has("senha")).isFalse();
        long id = usuario.required("id").asLong();
        String token = entrar(email, SENHA_USUARIO);
        long funcionario = criarNaUnidade(FUNCIONARIOS, tokenA, norte,
                Map.of("nome", "Equipe Norte", "cargo", "Operador", "area", "Setor Norte"));

        mvc.perform(get("/api/acesso/contexto").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(jsonPath("$.perfil").value("CONSULTA"))
                .andExpect(jsonPath("$.unidades.length()").value(1))
                .andExpect(jsonPath("$.unidades[0].id").value(norte));
        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(jsonPath("$[0].id").value(funcionario));
        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, token).header(UNIDADE, 0))
                .andExpect(status().isForbidden());
        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, token).header(UNIDADE, sul))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/relatorios/funcionarios").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk());
        mvc.perform(get("/api/relatorios/funcionarios/csv").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isForbidden());
        mvc.perform(patch(FUNCIONARIOS + "/" + funcionario + "/status").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isForbidden());
        mvc.perform(post(EPIS).header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"nome\":\"Capacete\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(delete(TREINAMENTOS + "/1").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/acesso/usuarios").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isForbidden());

        String alterar = "/api/acesso/usuarios/" + id;
        mvc.perform(put(alterar).header(HttpHeaders.AUTHORIZATION, tokenB).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("unidadeId", outro, "perfil", "GESTOR"))))
                .andExpect(status().isNotFound());
        mvc.perform(put(alterar).header(HttpHeaders.AUTHORIZATION, tokenA).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("unidadeId", outro, "perfil", "GESTOR"))))
                .andExpect(status().isForbidden());
        mvc.perform(put(alterar).header(HttpHeaders.AUTHORIZATION, tokenA).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("unidadeId", sul, "perfil", "GESTOR"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.perfil").value("GESTOR"));

        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, token).header(UNIDADE, norte))
                .andExpect(status().isForbidden());
        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(jsonPath("$.length()").value(0));
        criar(FUNCIONARIOS, token, Map.of("nome", "Equipe Sul", "cargo", "Operador", "area", "Setor Sul"));
        mvc.perform(get(FUNCIONARIOS).header(HttpHeaders.AUTHORIZATION, tokenA).header(UNIDADE, sul))
                .andExpect(jsonPath("$[0].nome").value("Equipe Sul"));
        mvc.perform(get("/api/relatorios/funcionarios/csv").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk());
    }

    @Test
    void administracaoDeUnidadesEDeContasExigeAEmpresaResponsavel() throws Exception {
        long unidade = criarUnidade(tokenA, "Operações");
        long outra = criarUnidade(tokenB, "Operações");
        mvc.perform(get("/api/acesso/contexto").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(jsonPath("$.perfil").value("ADMINISTRADOR"))
                .andExpect(jsonPath("$.unidades.length()").value(2))
                .andExpect(jsonPath("$.unidades[0].nome").value("Matriz"))
                .andExpect(jsonPath("$.unidades[1].id").value(unidade));
        mvc.perform(put("/api/acesso/unidades/" + outra).header(HttpHeaders.AUTHORIZATION, tokenA)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"nome\":\"Alterada\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(put("/api/acesso/unidades/" + unidade).header(HttpHeaders.AUTHORIZATION, tokenA)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"nome\":\" Operações Sul \"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.nome").value("Operações Sul"));
        mvc.perform(post("/api/acesso/unidades").header(HttpHeaders.AUTHORIZATION, tokenA)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"nome\":\"operações sul\"}"))
                .andExpect(status().isConflict());
        mvc.perform(post("/api/acesso/usuarios").header(HttpHeaders.AUTHORIZATION, tokenA)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
                                "nome", "Conta duplicada", "email", emailEmpresaA, "senha", SENHA_USUARIO,
                                "unidadeId", 0, "perfil", "GESTOR"))))
                .andExpect(status().isConflict());
    }

    private long criarUnidade(String token, String nome) throws Exception {
        return criar("/api/acesso/unidades", token, Map.of("nome", nome));
    }

    private long criarNaUnidade(String path, String token, long unidade, Map<String, String> campos) throws Exception {
        return respostaJson(post(path).header(HttpHeaders.AUTHORIZATION, token).header(UNIDADE, unidade)
                    .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(campos)), 201)
                .required("id").asLong();
    }

    private String cadastrarEmpresa() throws Exception {
        String codigo = UUID.randomUUID().toString().replace("-", "");
        String email = codigo + "@example.com";
        mvc.perform(post("/api/empresas").contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(Map.of(
                            "razaoSocial", "Empresa " + codigo, "cnpj", codigo, "cpf", codigo,
                            "emailCorporativo", email, "telefone", "11999990000",
                            "nomeResponsavel", "Responsável", "cargo", "Gestor", "senha", SENHA_EMPRESA))))
                .andExpect(status().isCreated());
        return email;
    }

    private String entrar(String email, String senha) throws Exception {
        JsonNode resposta = respostaJson(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email, "senha", senha))), 200);
        return "Bearer " + resposta.required("token").asText();
    }

    private long criar(String path, String token, Map<String, String> campos) throws Exception {
        JsonNode resposta = respostaJson(post(path).header(HttpHeaders.AUTHORIZATION, token)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(campos)), 201);
        return resposta.required("id").asLong();
    }

    private JsonNode respostaJson(RequestBuilder request, int statusEsperado) throws Exception {
        String conteudo = mvc.perform(request).andExpect(status().is(statusEsperado))
                .andReturn().getResponse().getContentAsString();
        return json.readTree(conteudo);
    }
}
