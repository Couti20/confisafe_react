package com.confisafe.backend.service;

import com.confisafe.backend.dto.CameraRequest;
import com.confisafe.backend.dto.CameraResponse;
import com.confisafe.backend.model.Camera;
import com.confisafe.backend.repository.CameraRepository;
import com.confisafe.backend.security.ContaAtual;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@Transactional
public class CameraService {

    private static final Set<String> PROTOCOLOS = Set.of("rtsp", "http", "https");

    private final CameraRepository cameras;
    private final ContaAtual contaAtual;

    public CameraService(CameraRepository cameras, ContaAtual contaAtual) {
        this.cameras = cameras;
        this.contaAtual = contaAtual;
    }

    @Transactional(readOnly = true)
    public List<CameraResponse> listar() {
        return cameras.findAllByEmpresaIdOrderById(contaAtual.empresaDaConta().getId())
                .stream().map(CameraResponse::from).toList();
    }

    public CameraResponse criar(CameraRequest request) {
        Camera camera = new Camera();
        camera.setEmpresa(contaAtual.empresaDaConta());
        aplicar(camera, request);
        return CameraResponse.from(cameras.save(camera));
    }

    public CameraResponse editar(Long id, CameraRequest request) {
        Camera camera = buscarDaEmpresa(id);
        aplicar(camera, request);
        return CameraResponse.from(camera);
    }

    public void excluir(Long id) {
        cameras.delete(buscarDaEmpresa(id));
    }

    private Camera buscarDaEmpresa(Long id) {
        return cameras.findByIdAndEmpresaId(id, contaAtual.empresaDaConta().getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Câmera não encontrada."));
    }

    private void aplicar(Camera camera, CameraRequest request) {
        camera.setNome(request.nome().strip());
        camera.setSetor(request.setor().strip());
        camera.setEndereco(normalizarEndereco(request));
        camera.setMonitorarEpi(request.monitorarEpi());
        camera.setAlertas(request.alertas());
    }

    private String normalizarEndereco(CameraRequest request) {
        String endereco = request.endereco().strip();
        if (!endereco.contains("://")) {
            endereco = request.protocolo() + "://" + endereco;
        }
        URI uri;
        try {
            uri = URI.create(endereco);
        } catch (IllegalArgumentException e) {
            throw enderecoInvalido();
        }
        String protocolo = uri.getScheme();
        if (protocolo == null || !PROTOCOLOS.contains(protocolo.toLowerCase(Locale.ROOT))
                || uri.getHost() == null || uri.getRawUserInfo() != null || uri.getRawQuery() != null
                || uri.getRawFragment() != null || uri.getPort() > 65535 || uri.getPort() == 0) {
            throw enderecoInvalido();
        }
        int porta = request.porta() == null ? uri.getPort() : request.porta();
        String autoridade = uri.getHost() + (porta < 0 ? "" : ":" + porta);
        String normalizado = protocolo.toLowerCase(Locale.ROOT) + "://" + autoridade + uri.getRawPath();
        if (normalizado.length() > 512) {
            throw enderecoInvalido();
        }
        return normalizado;
    }

    private ResponseStatusException enderecoInvalido() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Informe um endereço RTSP, HTTP ou HTTPS sem credenciais, parâmetros ou fragmentos.");
    }
}
