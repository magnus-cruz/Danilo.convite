package com.formatura.api;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Controller REST para Registro de Respostas de Confirmação
 * Recebe e processa as respostas dos convidados via POST
 * 
 * Endpoints:
 * - POST /api/confirmacao - Registrar nova resposta
 * - GET /api/confirmacao - Listar todas as respostas (admin)
 * - GET /api/confirmacao/estatisticas - Obter estatísticas
 */
@RestController
@RequestMapping("/api/confirmacao")
@CrossOrigin(origins = "*", maxAge = 3600)
public class RegistroRespostaController {

    @Autowired
    private RespostaService respostaService;

    @Autowired
    private EmailService emailService;

    /**
     * Registrar uma nova resposta de confirmação
     * 
     * @param resposta Objeto com os dados da resposta
     * @return ResponseEntity com ID da resposta criada
     */
    @PostMapping
    public ResponseEntity<?> registrarResposta(@RequestBody RespostaSimmDTO resposta) {
        try {
            // Validar dados
            if (resposta.getTipo() == null || resposta.getTipo().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("sucesso", false, "mensagem", "Tipo de resposta é obrigatório"));
            }

            // Salvar resposta no banco de dados
            Resposta respostaSalva = respostaService.salvarResposta(resposta);

            // Enviar email de confirmação (opcional)
            if ("aceito".equalsIgnoreCase(resposta.getTipo())) {
                emailService.enviarEmailConfirmacao(respostaSalva);
            }

            return ResponseEntity.ok(Map.of(
                "sucesso", true,
                "id", respostaSalva.getId(),
                "mensagem", "Resposta registrada com sucesso",
                "timestamp", LocalDateTime.now(),
                "tipo", resposta.getTipo()
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500)
                .body(Map.of(
                    "sucesso", false,
                    "mensagem", "Erro ao registrar resposta: " + e.getMessage()
                ));
        }
    }

    /**
     * Listar todas as respostas (requer autenticação)
     */
    @GetMapping
    public ResponseEntity<?> listarRespostas(
            @RequestParam(defaultValue = "0") int pagina,
            @RequestParam(defaultValue = "20") int tamanho) {
        try {
            List<Resposta> respostas = respostaService.listarRespostas(pagina, tamanho);
            long total = respostaService.contarRespostas();

            return ResponseEntity.ok(Map.of(
                "sucesso", true,
                "total", total,
                "pagina", pagina,
                "tamanho", tamanho,
                "dados", respostas
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500)
                .body(Map.of("sucesso", false, "mensagem", "Erro ao listar respostas"));
        }
    }

    /**
     * Obter estatísticas das respostas
     */
    @GetMapping("/estatisticas")
    public ResponseEntity<?> obterEstatisticas() {
        try {
            Map<String, Object> stats = respostaService.obterEstatisticas();

            return ResponseEntity.ok(Map.of(
                "sucesso", true,
                "dados", stats,
                "timestamp", LocalDateTime.now()
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500)
                .body(Map.of("sucesso", false, "mensagem", "Erro ao obter estatísticas"));
        }
    }

    /**
     * Buscar resposta por ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> obterResposta(@PathVariable String id) {
        try {
            Resposta resposta = respostaService.obterRespostaPorId(id);

            if (resposta == null) {
                return ResponseEntity.status(404)
                    .body(Map.of("sucesso", false, "mensagem", "Resposta não encontrada"));
            }

            return ResponseEntity.ok(Map.of(
                "sucesso", true,
                "dados", resposta
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500)
                .body(Map.of("sucesso", false, "mensagem", "Erro ao obter resposta"));
        }
    }

    /**
     * Deletar resposta (admin only)
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletarResposta(@PathVariable String id) {
        try {
            boolean deletado = respostaService.deletarResposta(id);

            if (!deletado) {
                return ResponseEntity.status(404)
                    .body(Map.of("sucesso", false, "mensagem", "Resposta não encontrada"));
            }

            return ResponseEntity.ok(Map.of(
                "sucesso", true,
                "mensagem", "Resposta deletada com sucesso"
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500)
                .body(Map.of("sucesso", false, "mensagem", "Erro ao deletar resposta"));
        }
    }

    /**
     * Health check da API
     */
    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok(Map.of(
            "status", "OK",
            "timestamp", LocalDateTime.now(),
            "versao", "1.0.0"
        ));
    }
}

/**
 * DTO para receber dados da resposta
 */
@Setter
@Getter
class RespostaSimmDTO {
    private String tipo;                  // "aceito", "pendente"
    private String professor;
    private String turma;
    private int ano;
    private String userAgent;
    private String pagina;
    private LocalDateTime timestamp;

    // Getters e Setters
    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getProfessor() {
        return professor;
    }

    public void setProfessor(String professor) {
        this.professor = professor;
    }

    public String getTurma() {
        return turma;
    }

    public void setTurma(String turma) {
        this.turma = turma;
    }

    public int getAno() {
        return ano;
    }

    public void setAno(int ano) {
        this.ano = ano;
    }

    public String getUserAgent() {
        return userAgent;
    }

    public void setUserAgent(String userAgent) {
        this.userAgent = userAgent;
    }

    public String getPagina() {
        return pagina;
    }

    public void setPagina(String pagina) {
        this.pagina = pagina;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}

/**
 * Entidade Resposta (JPA Entity)
 */
@Entity
@Table(name = "respostas_formatura")
@Setter
@Getter
class Resposta {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String tipo;              // aceito, pendente

    @Column(nullable = false)
    private String professor;

    @Column(nullable = false)
    private String turma;

    @Column(nullable = false)
    private int ano;

    @Column(length = 1000)
    private String userAgent;

    @Column(length = 500)
    private String pagina;

    @Column(nullable = false, updatable = false)
    @CreationTimestamp
    private LocalDateTime dataCriacao;

    @Column(insertable = false, updatable = false)
    @UpdateTimestamp
    private LocalDateTime dataAtualizacao;

    @Column(length = 20)
    private String enderecoIP;

    // Getters e Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getProfessor() {
        return professor;
    }

    public void setProfessor(String professor) {
        this.professor = professor;
    }

    public String getTurma() {
        return turma;
    }

    public void setTurma(String turma) {
        this.turma = turma;
    }

    public int getAno() {
        return ano;
    }

    public void setAno(int ano) {
        this.ano = ano;
    }

    public String getUserAgent() {
        return userAgent;
    }

    public void setUserAgent(String userAgent) {
        this.userAgent = userAgent;
    }

    public String getPagina() {
        return pagina;
    }

    public void setPagina(String pagina) {
        this.pagina = pagina;
    }

    public LocalDateTime getDataCriacao() {
        return dataCriacao;
    }

    public void setDataCriacao(LocalDateTime dataCriacao) {
        this.dataCriacao = dataCriacao;
    }

    public LocalDateTime getDataAtualizacao() {
        return dataAtualizacao;
    }

    public void setDataAtualizacao(LocalDateTime dataAtualizacao) {
        this.dataAtualizacao = dataAtualizacao;
    }

    public String getEnderecoIP() {
        return enderecoIP;
    }

    public void setEnderecoIP(String enderecoIP) {
        this.enderecoIP = enderecoIP;
    }
}

/**
 * Service para lógica de negócio
 */
@Service
class RespostaService {
    
    @Autowired
    private RespostaRepository repository;

    public Resposta salvarResposta(RespostaSimmDTO dto) {
        Resposta resposta = new Resposta();
        resposta.setTipo(dto.getTipo());
        resposta.setProfessor(dto.getProfessor());
        resposta.setTurma(dto.getTurma());
        resposta.setAno(dto.getAno());
        resposta.setUserAgent(dto.getUserAgent());
        resposta.setPagina(dto.getPagina());
        
        return repository.save(resposta);
    }

    public List<Resposta> listarRespostas(int pagina, int tamanho) {
        return repository.findAll(PageRequest.of(pagina, tamanho)).getContent();
    }

    public long contarRespostas() {
        return repository.count();
    }

    public Resposta obterRespostaPorId(String id) {
        return repository.findById(id).orElse(null);
    }

    public boolean deletarResposta(String id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }

    public Map<String, Object> obterEstatisticas() {
        long aceitos = repository.countByTipo("aceito");
        long pendentes = repository.countByTipo("pendente");
        long total = repository.count();

        return Map.of(
            "aceitos", aceitos,
            "pendentes", pendentes,
            "recusados", total - aceitos - pendentes,
            "total", total,
            "percentualAceitos", total > 0 ? (aceitos * 100.0 / total) : 0
        );
    }
}

/**
 * Repository JPA
 */
@Repository
interface RespostaRepository extends JpaRepository<Resposta, String> {
    long countByTipo(String tipo);
    List<Resposta> findByTipo(String tipo);
    List<Resposta> findByAno(int ano);
}

/**
 * Service de Email (opcional)
 */
@Service
class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void enviarEmailConfirmacao(Resposta resposta) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo("formatura@example.com");
            message.setSubject("🎓 Confirmação de Padrinho");
            message.setText(
                "Prof. Danilo Souza Almeida confirmou que será padrinho da Turma Nina da Hora 2025!\n\n" +
                "Data: " + resposta.getDataCriacao()
            );
            
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Erro ao enviar email: " + e.getMessage());
        }
    }
}
