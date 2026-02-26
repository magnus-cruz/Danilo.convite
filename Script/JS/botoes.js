/* ========================================
   BOTÕES.JS - Lógica de Interação dos Botões
   ======================================== */

// ========================================
// MENSAGENS ROTATIVAS DO TOOLTIP
// ========================================

const mensagensTooltip = [
    'Essa opção continua escapando… 😌',
    'Não existe esse caminho, Professor 🙃',
    'O botão certo já está esperando!',
    'Tente o da esquerda desta vez 😄',
    'Essa opção é apenas decorativa ✨',
    'O destino já foi escrito… 🎓',
    'Impossível escolher esse caminho 😇',
    'Talvez na próxima vez… ou não 😏',
];

let indiceTooltipAtual = 0;

// ========================================
// ELEMENTOS DO DOM
// ========================================

const btnAceito = document.getElementById('btnAceito');
const btnNaoAceito = document.getElementById('btnNaoAceito');
const btnPensar = document.getElementById('btnPensar');
const btnRow = document.getElementById('btnRow');
const btnDivider = document.getElementById('btnDivider');
const botoesCont = document.querySelector('.botoes-container');
const overlayAceito = document.getElementById('overlayAceito');
const overlayPensar = document.getElementById('overlayPensar');
const btnFecharAceito = document.getElementById('btnFecharAceito');
const btnFecharPensar = document.getElementById('btnFecharPensar');

// ========================================
// EVENTOS DO BOTÃO "ACEITO COM HONRA"
// ========================================

if (btnAceito) {
    btnAceito.addEventListener('click', () => {
        // Registrar resposta via API
        registrarResposta('aceito');

        // Abrir overlay de confirmação
        abrirOverlay('overlayAceito');

        // Reproduzir confetes
        if (typeof confettiAnimator !== 'undefined') {
            confettiAnimator.createConfetti(130);
        }
    });

    // Adicionar evento de touch para mobile
    btnAceito.addEventListener('touchstart', (e) => {
        // Simular efeito hover no touch
        btnAceito.style.transform = 'scale(0.98)';
    });

    btnAceito.addEventListener('touchend', (e) => {
        btnAceito.style.transform = '';
    });
}

// ========================================
// EVENTOS DO BOTÃO "NÃO ACEITO" (IMPOSSÍVEL)
// ========================================

if (btnNaoAceito) {
    // Variáveis de controle
    let isEscapando = false;
    let tentativasEscape = 0;

    // Função para fazer o botão "escapar"
    const fazerBotaoEscapar = (event) => {
        if (isEscapando) return;

        isEscapando = true;
        tentativasEscape++;

        // Adicionar animação de swap
        if (btnRow) {
            btnRow.style.animation = 'swapBump 0.4s ease-in-out';
        }

        // Trocar a ordem visual dos botões dentro do btnRow
        if (btnRow && btnAceito && btnNaoAceito && btnDivider) {
            if (btnAceito.nextElementSibling === btnDivider) {
                // Ordem atual: btnAceito | btnDivider | btnNaoAceito
                // Nova ordem: btnNaoAceito | btnDivider | btnAceito
                btnRow.appendChild(btnAceito);
            } else {
                // Ordem atual: btnNaoAceito | btnDivider | btnAceito
                // Nova ordem: btnAceito | btnDivider | btnNaoAceito
                btnRow.insertBefore(btnAceito, btnRow.firstChild);
            }
        }

        // Mostrar tooltip com mensagem rotativa
        const mensagem = mensagensTooltip[indiceTooltipAtual % mensagensTooltip.length];
        indiceTooltipAtual++;

        if (typeof mostrarTooltip !== 'undefined') {
            mostrarTooltip(mensagem);
        } else {
            const tooltip = document.getElementById('tooltipNaoAceito');
            if (tooltip) {
                const tooltipTexto = tooltip.querySelector('.tooltip-texto');
                if (tooltipTexto) tooltipTexto.textContent = mensagem;
                tooltip.classList.add('active');
                setTimeout(() => tooltip.classList.remove('active'), 3000);
            }
        }

        // Remover animação após terminar
        setTimeout(() => {
            if (btnRow) btnRow.style.animation = '';
            isEscapando = false;
        }, 400);
    };

    // Mouseenter e mouseout
    btnNaoAceito.addEventListener('mouseenter', fazerBotaoEscapar);
    btnNaoAceito.addEventListener('mousemove', (event) => {
        // Considerar que o mouse está muito perto como mouseenter
        if (event.movementX !== 0 || event.movementY !== 0) {
            const rect = btnNaoAceito.getBoundingClientRect();
            const distancia = Math.sqrt(
                Math.pow(event.clientX - rect.left - rect.width / 2, 2) +
                Math.pow(event.clientY - rect.top - rect.height / 2, 2)
            );

            // Se muito perto da borda, fazer escapar
            if (distancia < rect.width / 2 + 20) {
                // Já está próximo, não fazer nada a menos que mouseenter foi acionado
            }
        }
    });

    // Evento de touch para mobile
    btnNaoAceito.addEventListener('touchstart', (event) => {
        event.preventDefault();
        fazerBotaoEscapar(event);
    });

    // Click nunca registra (implementar também sem event.preventDefault para compatibilidade)
    btnNaoAceito.addEventListener('click', (event) => {
        // Não fazer nada, o clique é "inútil"
        // Opcional: mostrar mensagem adicional
    });

    // Prevenir que o botão seja focado via tab (mais imersivo)
    btnNaoAceito.setAttribute('tabindex', '-1');
}

// ========================================
// EVENTOS DO BOTÃO "PRECISO PENSAR"
// ========================================

if (btnPensar) {
    btnPensar.addEventListener('click', () => {
        // Registrar resposta como "pendente"
        registrarResposta('pendente');

        // Abrir overlay de espera
        abrirOverlay('overlayPensar');
    });

    // Adicionar evento de touch para mobile
    btnPensar.addEventListener('touchstart', (e) => {
        btnPensar.style.transform = 'scale(0.98)';
    });

    btnPensar.addEventListener('touchend', (e) => {
        btnPensar.style.transform = '';
    });
}

// ========================================
// GERENCIAMENTO DE OVERLAYS
// ========================================

// Botão para fechar overlay de "Aceito"
if (btnFecharAceito) {
    btnFecharAceito.addEventListener('click', () => {
        fecharOverlay('overlayAceito');
    });
}

// Botão para fechar overlay de "Pensar"
if (btnFecharPensar) {
    btnFecharPensar.addEventListener('click', () => {
        fecharOverlay('overlayPensar');
    });
}

// Fechar overlay ao clicar fora (no backdrop)
document.querySelectorAll('.overlay').forEach((overlay) => {
    overlay.addEventListener('click', (event) => {
        if (event.target === overlay) {
            overlay.classList.remove('active');

            // Parar confetes
            if (typeof confettiAnimator !== 'undefined') {
                confettiAnimator.stop();
            }
        }
    });
});

// Fechar overlay com ESC
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        const overlays = document.querySelectorAll('.overlay.active');
        overlays.forEach((overlay) => {
            overlay.classList.remove('active');

            // Parar confetes
            if (typeof confettiAnimator !== 'undefined') {
                confettiAnimator.stop();
            }
        });
    }
});

// ========================================
// FUNÇÃO DE REGISTRO DE RESPOSTA
// ========================================

function registrarResposta(tipo) {
    // Esta função será implementada em confirmacao.js
    if (typeof enviarConfirmacao !== 'undefined') {
        enviarConfirmacao(tipo);
    } else {
        console.log('Resposta registrada:', tipo);
    }
}

// ========================================
// FUNÇÃO AUXILIAR PARA ABRIR OVERLAY
// ========================================

function abrirOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    if (overlay) {
        overlay.classList.add('active');
    }
}

function fecharOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    if (overlay) {
        overlay.classList.remove('active');

        // Parar confetes
        if (typeof confettiAnimator !== 'undefined') {
            confettiAnimator.stop();
        }
    }
}

// ========================================
// COMPATIBILIDADE COM ACESSIBILIDADE
// ========================================

// Adicionar ARIA labels aos botões
if (btnAceito) {
    btnAceito.setAttribute('aria-label', 'Aceitar convite de padrinho de formatura');
}

if (btnNaoAceito) {
    btnNaoAceito.setAttribute('aria-label', 'Recusar convite (este botão tenta escapar)');
}

if (btnPensar) {
    btnPensar.setAttribute('aria-label', 'Preciso pensar sobre o convite');
}

// ========================================
// EFEITOS DE FEEDBACK SONORO (Opcional)
// ========================================

/**
 * Reproduzir som subtil (opcional)
 * Descomente se quiser adicionar sons
 */
// function reproduzirSom(url) {
//     const audio = new Audio(url);
//     audio.volume = 0.3;
//     audio.play().catch(err => console.log('Erro ao reproduzir som:', err));
// }

// ========================================
// INICIALIZAÇÃO FINAL
// ========================================

console.log('🎓 Página de convite de formatura carregada com sucesso!');
console.log('📍 Tentativas de clicar em "Não aceito":', 0);
