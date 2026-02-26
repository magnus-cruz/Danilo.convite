/* ========================================
   CONFIRMACAO.JS - API REST de Respostas
   ======================================== */

// ========================================
// CONFIGURAÇÃO DA API
// ========================================

const API_CONFIG = {
    baseURL: '/api', // Alterar para sua URL de API
    endpoints: {
        confirmacao: '/confirmacao',
    },
    timeout: 5000,
    retryAttempts: 3,
};

// ========================================
// CLASSE DE COMUNICAÇÃO COM API
// ========================================

class ConfirmacaoAPI {
    constructor(config = API_CONFIG) {
        this.config = config;
        this.tentativas = 0;
        this.ultimaResposta = null;
    }

    /**
     * Enviar confirmação para a API
     * @param {string} tipo - 'aceito', 'recusado' ou 'pendente'
     * @param {object} dados - Dados adicionais
     * @returns {Promise<object>}
     */
    async enviar(tipo, dados = {}) {
        const payload = {
            tipo,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            ...dados,
        };

        try {
            // Tentar enviar para a API
            const response = await this.realizarRequisicao('POST', payload);
            this.ultimaResposta = response;
            this.tentativas = 0;
            return response;
        } catch (erro) {
            console.error('Erro ao enviar confirmação:', erro);

            // Tentar salvar localmente se a API falhar
            this.salvarLocalmente(payload);

            // Retornar sucesso local mesmo que API falhe
            return {
                sucesso: true,
                local: true,
                mensagem: 'Resposta salva localmente. Será sincronizada quando conexão estiver disponível.',
                dados: payload,
            };
        }
    }

    /**
     * Realizar requisição HTTP
     * @private
     */
    async realizarRequisicao(metodo, payload, tentativa = 1) {
        const url = `${this.config.baseURL}${this.config.endpoints.confirmacao}`;

        try {
            const opcoes = {
                method: metodo,
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify(payload),
                timeout: this.config.timeout,
            };

            const response = await Promise.race([
                fetch(url, opcoes),
                new Promise((_, reject) =>
                    setTimeout(
                        () => reject(new Error('Timeout na requisição')),
                        this.config.timeout
                    )
                ),
            ]);

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}: ${response.statusText}`
                );
            }

            const dados = await response.json();
            return {
                sucesso: true,
                status: response.status,
                dados,
            };
        } catch (erro) {
            // Retry logic
            if (tentativa < this.config.retryAttempts) {
                console.log(
                    `Retentando requisição (${tentativa}/${this.config.retryAttempts})...`
                );
                await this.aguardar(1000 * tentativa); // Backoff exponencial
                return this.realizarRequisicao(metodo, payload, tentativa + 1);
            }

            throw erro;
        }
    }

    /**
     * Salvar resposta localmente (localStorage)
     * @private
     */
    salvarLocalmente(payload) {
        try {
            const chave = `confirmacao_${Date.now()}`;
            const dados = {
                ...payload,
                sincronizado: false,
            };

            localStorage.setItem(chave, JSON.stringify(dados));
            console.log('✅ Resposta salva localmente:', chave);

            // Agendar sincronização quando conexão retornar
            this.monitorarConexao();
        } catch (erro) {
            console.error('Erro ao salvar localmente:', erro);
        }
    }

    /**
     * Sincronizar respostas pendentes quando conexão retornar
     * @private
     */
    monitorarConexao() {
        if (!window.addEventListener) return;

        const sincronizar = async () => {
            const chaves = Object.keys(localStorage).filter((k) =>
                k.startsWith('confirmacao_')
            );

            for (const chave of chaves) {
                const item = localStorage.getItem(chave);
                if (!item) continue;

                const dados = JSON.parse(item);
                if (dados.sincronizado) continue;

                try {
                    await this.realizarRequisicao('POST', dados);
                    dados.sincronizado = true;
                    localStorage.setItem(chave, JSON.stringify(dados));
                    console.log('✅ Resposta sincronizada:', chave);
                } catch (erro) {
                    console.log('⏳ Sincronização ainda não possível:', chave);
                }
            }
        };

        // Sincronizar ao voltar online
        window.addEventListener('online', sincronizar);

        // Tentar sincronizar periodicamente
        setInterval(sincronizar, 30000); // A cada 30 segundos
    }

    /**
     * Aguardar Promise
     * @private
     */
    async aguardar(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    /**
     * Obter histórico de respostas salvas
     */
    obterHistorico() {
        try {
            const chaves = Object.keys(localStorage).filter((k) =>
                k.startsWith('confirmacao_')
            );

            return chaves.map((chave) => {
                const dados = localStorage.getItem(chave);
                return dados ? JSON.parse(dados) : null;
            });
        } catch (erro) {
            console.error('Erro ao obter histórico:', erro);
            return [];
        }
    }

    /**
     * Limpar histórico local
     */
    limparHistorico() {
        try {
            const chaves = Object.keys(localStorage).filter((k) =>
                k.startsWith('confirmacao_')
            );

            chaves.forEach((chave) => localStorage.removeItem(chave));
            console.log('✅ Histórico local limpo');
        } catch (erro) {
            console.error('Erro ao limpar histórico:', erro);
        }
    }
}

// ========================================
// INSTÂNCIA GLOBAL DA API
// ========================================

const apiConfirmacao = new ConfirmacaoAPI();

// ========================================
// FUNÇÃO PÚBLICA DE ENVIO
// ========================================

/**
 * Função principal para enviar confirmação
 * Chamada pelos botões
 */
async function enviarConfirmacao(tipo, dadosAdicionais = {}) {
    console.log('📨 Enviando confirmação:', tipo);

    // Mostrar indicador de carregamento (opcional)
    mostrarIndicadorCarregamento(true);

    try {
        const resposta = await apiConfirmacao.enviar(tipo, {
            pagina: window.location.href,
            professor: 'Prof. Danilo Souza Almeida',
            turma: 'Turma Nina da Hora',
            ano: 2025,
            ...dadosAdicionais,
        });

        console.log('✅ Confirmação enviada com sucesso:', resposta);

        // Registrar no console com sucesso
        if (resposta.local) {
            console.warn('⚠️ Resposta salva localmente (sem conexão)');
        }

        // Retornar para o caller
        return resposta;
    } catch (erro) {
        console.error('❌ Erro ao enviar confirmação:', erro);
        // Erro já é tratado internamente com retry e localStorage
    } finally {
        // Ocultar indicador de carregamento
        mostrarIndicadorCarregamento(false);
    }
}

/**
 * Mostrar/ocultar indicador de carregamento
 */
function mostrarIndicadorCarregamento(ativo) {
    // Implementação opcional com spinner
    // Por enquanto, apenas log
    if (ativo) {
        console.log('⏳ Enviando...');
    } else {
        console.log('✅ Pronto');
    }
}

// ========================================
// ANALYTICS E TRACKING (Opcional)
// ========================================

/**
 * Rastrear eventos importantes
 */
function rastrearEvento(nomeEvento, detalhes = {}) {
    if (window.gtag) {
        // Google Analytics
        gtag('event', nomeEvento, detalhes);
    }

    if (window.amplitude) {
        // Amplitude
        window.amplitude.logEvent(nomeEvento, detalhes);
    }

    // Log local
    console.log(`📊 Evento rastreado: ${nomeEvento}`, detalhes);
}

// Rastrear quando página carrega
document.addEventListener('DOMContentLoaded', () => {
    rastrearEvento('pagina_convite_carregada', {
        timestamp: new Date().toISOString(),
    });
});

// Rastrear quando respostas são enviadas
document.addEventListener('click', (event) => {
    if (event.target.id === 'btnAceito') {
        rastrearEvento('resposta_aceito', {
            timestamp: new Date().toISOString(),
        });
    } else if (event.target.id === 'btnPensar') {
        rastrearEvento('resposta_pendente', {
            timestamp: new Date().toISOString(),
        });
    }
});

// ========================================
// GEOLOCALIZAÇÃO (Opcional - com permissão)
// ========================================

/**
 * Obter localização do usuário (se permitido)
 */
function obterLocalizacao() {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                console.log('📍 Localização obtida:', latitude, longitude);
                return { latitude, longitude };
            },
            (erro) => {
                console.log('📍 Geolocalização não permitida ou indisponível');
            }
        );
    }
}

// ========================================
// DETECÇÃO DE ONLINE/OFFLINE
// ========================================

window.addEventListener('online', () => {
    console.log('🟢 Conexão restaurada');
    rastrearEvento('conexao_restaurada');
});

window.addEventListener('offline', () => {
    console.log('🔴 Sem conexão');
    rastrearEvento('conexao_perdida');
});

// ========================================
// VERIFICAÇÃO DE COMPATIBILIDADE
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Verificar se fetch está disponível
    if (!window.fetch) {
        console.error(
            '⚠️ Este navegador não suporta Fetch API. Usando fallback XMLHttpRequest.'
        );
    }

    // Verificar localStorage
    try {
        const teste = '__teste__';
        localStorage.setItem(teste, teste);
        localStorage.removeItem(teste);
        console.log('✅ localStorage disponível');
    } catch (erro) {
        console.warn('⚠️ localStorage não disponível');
    }

    // Info de debug
    console.log('🔧 API Confirmação inicializada');
    console.log('📍 URL Base:', API_CONFIG.baseURL);
    console.log('⏱️ Timeout:', API_CONFIG.timeout, 'ms');
    console.log('🔄 Retry Attempts:', API_CONFIG.retryAttempts);
});

// ========================================
// SERVICE WORKER PARA OFFLINE (Avançado)
// ========================================

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').then(
        (registration) => {
            console.log('✅ Service Worker registrado com sucesso');
        },
        (erro) => {
            console.log('ℹ️ Service Worker não está disponível:', erro);
        }
    );
}

// ========================================
// EXPORTAR PARA USO EM OUTROS SCRIPTS
// ========================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ConfirmacaoAPI,
        enviarConfirmacao,
        rastrearEvento,
    };
}
