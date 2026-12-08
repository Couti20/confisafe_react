package com.confisafe.backend.controller;

import com.confisafe.backend.model.Epi;
import com.confisafe.backend.model.Usuario;
import com.confisafe.backend.repository.EmpresaRepository;
import com.confisafe.backend.repository.EpiRepository;
import com.confisafe.backend.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.RequestBuilder;

import java.util.Map;
import java.util.UUID;
import java.time.Instant;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:confisafe-isolamento;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false",
        "jwt.secret=confisafe-isolamento-test-key-only-do-not-use-in-production",
        "confisafe.recuperacao.remetente=suporte@example.com",
        "confisafe.recuperacao.url=https://confisafe.example.com/redefinir-senha",
        "spring.mail.host=mail.example.com"
})
@AutoConfigureMockMvc
class IsolamentoEmpresaTest {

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
    @Autowired private PasswordEncoder passwordEncoder;
    @MockBean private JavaMailSender remetente;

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
    void camerasPersistemNaEmpresaERejeitamCredenciaisNaUrl() throws Exception {
        Map<String, String> camera = Map.of("nome", "Câmera A", "setor", "Entrada", "protocolo", "rtsp",
                "endereco", "[2001:db8::1]/stream", "porta", "8554");
        long id = criar("/api/cameras", tokenA, camera);
        mvc.perform(get("/api/cameras").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].endereco").value("rtsp://[2001:db8::1]:8554/stream"))
                .andExpect(jsonPath("$[0].empresa").doesNotExist());
        mvc.perform(get("/api/cameras").header(HttpHeaders.AUTHORIZATION, tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mvc.perform(put("/api/cameras/" + id).header(HttpHeaders.AUTHORIZATION, tokenB)
                    .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(camera)))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/api/cameras/" + id).header(HttpHeaders.AUTHORIZATION, tokenB))
                .andExpect(status().isNotFound());
        for (String endereco : new String[] {"rtsp://usuario:senha@camera.example.com", "https://camera.example.com/?chave=valor"}) {
            mvc.perform(post("/api/cameras").header(HttpHeaders.AUTHORIZATION, tokenA)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
                                "nome", "Câmera", "setor", "Entrada", "protocolo", "rtsp", "endereco", endereco))))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(put("/api/cameras/" + id).header(HttpHeaders.AUTHORIZATION, tokenA)
                    .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(camera)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(id));
        mvc.perform(delete("/api/cameras/" + id).header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isNoContent());
    }

    @Test
    void recuperacaoUsaLinkDeUsoUnicoEEncerraSessoesAnteriores() throws Exception {
        var captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        mvc.perform(get("/api/auth/recuperacao/status"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.disponivel").value(true));

        solicitarLink("desconhecido@example.com");
        solicitarLink(emailEmpresaA);
        verify(remetente, timeout(5000)).send(captor.capture());
        SimpleMailMessage mensagem = captor.getValue();
        assertThat(mensagem.getTo()).containsExactly(emailEmpresaA);
        var link = Pattern.compile("https://confisafe[.]example[.]com/redefinir-senha#token=([A-Za-z0-9_-]{43})")
                .matcher(mensagem.getText());
        assertThat(link.find()).isTrue();
        String token = link.group(1);

        var empresa = empresas.findByEmailCorporativo(emailEmpresaA).orElseThrow();
        assertThat(empresa.getHashRecuperacao()).matches("[a-f0-9]{64}").isNotEqualTo(token);
        assertThat(empresa.getRecuperacaoExpiraEm()).isAfter(Instant.now());

        confirmarNovaSenha(token, 204);
        confirmarNovaSenha(token, 400);
        mvc.perform(get("/api/auth/validate").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/validate").header(HttpHeaders.AUTHORIZATION, tokenB))
                .andExpect(status().isOk());
        entrar(emailEmpresaA, "NovaSenha123");
        verify(remetente, timeout(5000)).send(argThat((SimpleMailMessage mail) ->
                "Senha do ConfiSafe alterada".equals(mail.getSubject())));
    }

    @Test
    void linkExpiradoPreservaSenhaESessao() throws Exception {
        var captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        solicitarLink(emailEmpresaA);
        verify(remetente, timeout(5000)).send(captor.capture());
        var link = Pattern.compile("#token=([A-Za-z0-9_-]{43})").matcher(captor.getValue().getText());
        assertThat(link.find()).isTrue();

        var empresa = empresas.findByEmailCorporativo(emailEmpresaA).orElseThrow();
        empresa.setRecuperacaoExpiraEm(Instant.now().minusSeconds(5));
        empresas.save(empresa);

        confirmarNovaSenha(link.group(1), 400);
        entrar(emailEmpresaA, SENHA_EMPRESA);
        mvc.perform(get("/api/auth/validate").header(HttpHeaders.AUTHORIZATION, tokenA))
                .andExpect(status().isOk());
    }

    private void solicitarLink(String email) throws Exception {
        mvc.perform(post("/api/auth/recuperacao/solicitar").contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(Map.of("email", email))))
                .andExpect(status().isAccepted());
    }

    private void confirmarNovaSenha(String token, int statusEsperado) throws Exception {
        mvc.perform(post("/api/auth/recuperacao/confirmar").contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(Map.of("token", token, "novaSenha", "NovaSenha123"))))
                .andExpect(status().is(statusEsperado));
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
