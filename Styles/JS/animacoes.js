/* ========================================
   ANIMAÇÕES.JS - Confetes e Helpers de Animação
   ======================================== */

class ConfettiAnimator {
    constructor(canvasId = 'confettiesCanvas') {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.particles = [];
        this.mouseX = window.innerWidth / 2;
        this.mouseY = window.innerHeight / 2;
        this.animationId = null;

        if (this.canvas) {
            this.resizeCanvas();
            window.addEventListener('resize', () => this.resizeCanvas());
        }
    }

    resizeCanvas() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createConfetti(count = 130) {
        if (!this.canvas || !this.ctx) return;

        const colors = ['#0466c8', '#001233', '#ffffff', '#f0f4ff', '#0352a4'];

        for (let i = 0; i < count; i++) {
            const x = Math.random() * this.canvas.width;
            const y = -10;
            const vx = (Math.random() - 0.5) * 8;
            const vy = Math.random() * 3 + 2;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = Math.random() * 6 + 3;
            const rotation = Math.random() * Math.PI * 2;
            const rotationSpeed = (Math.random() - 0.5) * 0.1;

            this.particles.push({
                x,
                y,
                vx,
                vy,
                color,
                size,
                rotation,
                rotationSpeed,
                life: 1,
                decay: Math.random() * 0.01 + 0.005,
            });
        }

        this.animate();
    }

    animate() {
        if (!this.canvas || !this.ctx) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];

            // Atualizar posição
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.15; // Gravidade
            particle.rotation += particle.rotationSpeed;

            // Decair
            particle.life -= particle.decay;

            // Desenhar
            if (particle.life > 0) {
                this.ctx.save();
                this.ctx.globalAlpha = particle.life;
                this.ctx.translate(particle.x, particle.y);
                this.ctx.rotate(particle.rotation);
                this.ctx.fillStyle = particle.color;
                this.ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
                this.ctx.restore();
            } else {
                this.particles.splice(i, 1);
            }
        }

        if (this.particles.length > 0) {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }

    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        if (this.canvas && this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        this.particles = [];
    }
}

// ========================================
// INICIALIZAR CONFETES
// ========================================

const confettiAnimator = new ConfettiAnimator('confettiesCanvas');

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Animar transição de posição dos botões
 */
function animarSwapBump(element) {
    if (!element) return;

    // Resetar classe (se houver)
    element.classList.remove('swap-bump');

    // Forçar reflow para reiniciar a animação
    void element.offsetWidth;

    // Adicionar classe
    element.classList.add('swap-bump');

    // Remover classe após animação
    setTimeout(() => {
        element.classList.remove('swap-bump');
    }, 400);
}

/**
 * Mostrar tooltip rotativo com mensagens
 */
function mostrarTooltip(mensagem) {
    const tooltip = document.getElementById('tooltipNaoAceito');
    if (!tooltip) return;

    const tooltipTexto = tooltip.querySelector('.tooltip-texto');
    if (tooltipTexto) {
        tooltipTexto.textContent = mensagem;
    }

    tooltip.classList.add('active');

    // Auto-remover após 3 segundos
    setTimeout(() => {
        tooltip.classList.remove('active');
    }, 3000);
}

/**
 * Aplicar estilo CSS inline de animação
 */
function aplicarAnimacao(element, nomeAnimacao, duracao = '0.5s') {
    if (!element) return;

    element.style.animation = `${nomeAnimacao} ${duracao} ease-out`;

    // Remover inline style após animação
    element.addEventListener(
        'animationend',
        () => {
            element.style.animation = '';
        },
        { once: true }
    );
}

/**
 * Abrir overlay com efeito
 */
function abrirOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    if (!overlay) return;

    overlay.classList.add('active');

    // Focar no botão de fechar para acessibilidade
    const closeBtn = overlay.querySelector('.overlay-close');
    if (closeBtn) {
        closeBtn.focus();
    }
}

/**
 * Fechar overlay com efeito
 */
function fecharOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    if (!overlay) return;

    overlay.classList.remove('active');
    confettiAnimator.stop();
}

/**
 * Detectar dispositivo móvel
 */
function ehMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
    );
}

/**
 * Detectar toque
 */
function suportaToque() {
    return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        navigator.msMaxTouchPoints > 0
    );
}

/**
 * Adicionar CSS dinâmico
 */
function adicionarEstiloDinamico(css) {
    const style = document.createElement('style');
    style.type = 'text/css';
    style.textContent = css;
    document.head.appendChild(style);
    return style;
}

/**
 * Criar regra de animação CSS dinâmica
 */
function criarAnimacao(nomeAnimacao, keyframes) {
    const css = `
        @keyframes ${nomeAnimacao} {
            ${keyframes}
        }
    `;
    return adicionarEstiloDinamico(css);
}

/**
 * Debounce helper
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle helper
 */
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

/**
 * Adicionar classe CSS com transição
 */
function adicionarClasseComTransicao(element, className, delay = 0) {
    if (!element) return;

    setTimeout(() => {
        element.classList.add(className);
    }, delay);
}

/**
 * Remover classe CSS com transição
 */
function removerClasseComTransicao(element, className, delay = 0) {
    if (!element) return;

    setTimeout(() => {
        element.classList.remove(className);
    }, delay);
}

/**
 * Animar valor numérico
 */
function animarNumero(elemento, valor, duracao = 1000) {
    if (!elemento) return;

    const inicio = 0;
    const passo = valor / (duracao / 16); // Aproximadamente 60fps
    let atual = inicio;

    const intervalo = setInterval(() => {
        atual += passo;
        if (atual >= valor) {
            elemento.textContent = valor;
            clearInterval(intervalo);
        } else {
            elemento.textContent = Math.floor(atual);
        }
    }, 16);
}

/**
 * Efeito de ondulação no elemento (ripple effect)
 */
function efetoOndulacao(event) {
    const button = event.currentTarget;
    const circle = document.createElement('span');

    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    circle.style.width = circle.style.height = size + 'px';
    circle.style.left = x + 'px';
    circle.style.top = y + 'px';
    circle.classList.add('ripple');

    button.appendChild(circle);

    setTimeout(() => {
        circle.remove();
    }, 600);
}

/**
 * Inicializar observers para animações ao aparecer
 */
function inicializarIntersectionObserver() {
    const observadorOpcoes = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
    };

    const observador = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observador.unobserve(entry.target);
            }
        });
    }, observadorOpcoes);

    // Observar elementos animáveis
    document.querySelectorAll('[data-animate]').forEach((el) => {
        observador.observe(el);
    });
}

/**
 * Exemplo de uso com IntersectionObserver iniciado
 */
document.addEventListener('DOMContentLoaded', () => {
    // Descomentar se quiser usar IntersectionObserver
    // inicializarIntersectionObserver();
});

// ========================================
// EXPORTAR PARA USO EM OUTROS SCRIPTS
// ========================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ConfettiAnimator,
        mostrarTooltip,
        abrirOverlay,
        fecharOverlay,
        ehMobile,
        suportaToque,
        debounce,
        throttle,
        animarSwapBump,
    };
}
