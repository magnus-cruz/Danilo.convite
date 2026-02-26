/* ========================================
   PARTÍCULAS.JS - Canvas de Partículas Animadas
   ======================================== */

class ParticlesBackground {
    constructor(canvasId = 'particlesCanvas') {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.particles = [];
        this.particleCount = 90;
        this.animationId = null;
        this.mouse = { x: null, y: null, radius: 150 };

        if (this.canvas && this.ctx) {
            this.resizeCanvas();
            this.criarParticulas();
            this.animar();
            this.adicionarEventListeners();
        }
    }

    resizeCanvas() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    criarParticulas() {
        if (!this.canvas) return;

        this.particles = [];

        for (let i = 0; i < this.particleCount; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            const vx = (Math.random() - 0.5) * 0.5; // Velocidade baixa para efeito flutuante
            const vy = (Math.random() - 0.5) * 0.5;
            const size = Math.random() * 2 + 1;
            const opacity = Math.random() * 0.5 + 0.3;
            const color = this.obterCorAleatoria();

            this.particles.push({
                x,
                y,
                vx,
                vy,
                size,
                opacity,
                color,
                maxOpacity: opacity,
            });
        }
    }

    obterCorAleatoria() {
        const cores = [
            'rgba(4, 102, 200, 0.4)',      // Azul secundário
            'rgba(0, 18, 51, 0.3)',        // Azul principal
            'rgba(255, 255, 255, 0.2)',    // Branco sutil
            'rgba(3, 82, 164, 0.35)',      // Azul médio
            'rgba(240, 244, 255, 0.2)',    // Azul claro
        ];

        return cores[Math.floor(Math.random() * cores.length)];
    }

    animar() {
        if (!this.canvas || !this.ctx) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach((particle) => {
            // Movimento base
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Interação com mouse
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = this.mouse.x - particle.x;
                const dy = this.mouse.y - particle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.mouse.radius) {
                    // Repelição do mouse
                    const angle = Math.atan2(dy, dx);
                    const force = (this.mouse.radius - distance) / this.mouse.radius;
                    particle.vx -= Math.cos(angle) * force * 1.5;
                    particle.vy -= Math.sin(angle) * force * 1.5;

                    // Aumentar opacidade perto do mouse
                    particle.opacity = Math.min(
                        particle.maxOpacity + 0.3,
                        particle.opacity + 0.1
                    );
                } else {
                    // Retornar ao valor de opacidade original gradualmente
                    particle.opacity = Math.max(
                        particle.maxOpacity * 0.5,
                        particle.opacity - 0.05
                    );
                }
            } else {
                // Retornar ao valor de opacidade original
                particle.opacity = Math.max(
                    particle.maxOpacity * 0.3,
                    particle.opacity - 0.05
                );
            }

            // Aplicar amortecimento
            particle.vx *= 0.98;
            particle.vy *= 0.98;

            // Limites do canvas (wrap around)
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;

            // Desenhar partícula
            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.ctx.globalAlpha = 1;

        // Desenhar conexões entre partículas próximas
        this.desenharConexoes();

        this.animationId = requestAnimationFrame(() => this.animar());
    }

    desenharConexoes() {
        if (!this.ctx) return;

        const distanciaMaxima = 150;

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const p1 = this.particles[i];
                const p2 = this.particles[j];

                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < distanciaMaxima) {
                    const opacidade = (1 - distance / distanciaMaxima) * 0.15;

                    this.ctx.strokeStyle = `rgba(4, 102, 200, ${opacidade})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.globalAlpha = opacidade;
                    this.ctx.beginPath();
                    this.ctx.moveTo(p1.x, p1.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                    this.ctx.globalAlpha = 1;
                }
            }
        }
    }

    adicionarEventListeners() {
        // Rastreamento de mouse
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = event.clientX;
            this.mouse.y = event.clientY;
        });

        // Saída do mouse
        document.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        // Toques no mobile
        if ('ontouchstart' in window) {
            document.addEventListener('touchmove', (event) => {
                if (event.touches.length > 0) {
                    this.mouse.x = event.touches[0].clientX;
                    this.mouse.y = event.touches[0].clientY;
                }
            });

            document.addEventListener('touchend', () => {
                this.mouse.x = null;
                this.mouse.y = null;
            });
        }

        // Redimensionamento da janela
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
    }

    parar() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    iniciar() {
        this.animar();
    }

    ajustarVelocidade(multiplicador) {
        this.particles.forEach((particle) => {
            particle.vx *= multiplicador;
            particle.vy *= multiplicador;
        });
    }
}

// ========================================
// INICIALIZAR PARTÍCULAS
// ========================================

let particlesBackground = null;

document.addEventListener('DOMContentLoaded', () => {
    particlesBackground = new ParticlesBackground('particlesCanvas');
});

// Parar animação quando documento não está visível (economia de bateria)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (particlesBackground) particlesBackground.parar();
    } else {
        if (particlesBackground) particlesBackground.iniciar();
    }
});

// ========================================
// EXPORTAR PARA USO EM OUTROS SCRIPTS
// ========================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ParticlesBackground,
    };
}
