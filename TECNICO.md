# 📚 Documentação Técnica - Convite de Formatura

## Arquitetura

```
┌─────────────────────────────────────────────────┐
│           FRONTEND (Estático)                   │
├─────────────────────────────────────────────────┤
│ ┌─────────────┐ ┌──────────────┐ ┌───────────┐ │
│ │ HTML5       │ │ CSS3         │ │ JavaScript│ │
│ │ Semântico   │ │ Responsivo   │ │ ES6+      │ │
│ └─────────────┘ └──────────────┘ └───────────┘ │
│  index.html    base.css          animacoes.js   │
│                componentes.css    botoes.js      │
│                responsive.css     particulas.js  │
└──────────────────────┬──────────────────────────┘
                       │ Fetch API (HTTP)
┌──────────────────────▼──────────────────────────┐
│           BACKEND (REST API)                    │
├─────────────────────────────────────────────────┤
│ Node.js / Python / Spring Boot                  │
│ POST /api/confirmacao                           │
│ GET  /api/confirmacao                           │
│ GET  /api/confirmacao/estatisticas              │
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│           DATABASE                              │
├─────────────────────────────────────────────────┤
│ MongoDB / MySQL / PostgreSQL                    │
│ Collection: respostas_formatura                 │
└─────────────────────────────────────────────────┘
```

---

## Fluxo de Dados

### 1. Carregar Página
```
1. Browser carrega index.html
2. HTML carrega CSS (base.css, componentes.css, responsive.css)
3. HTML carrega JS (animacoes.js, particulas.js, botoes.js, confirmacao.js)
4. Canvas de partículas inicia (particulas.js)
5. Página exibe com todas as animações
```

### 2. Usuário clica "Aceito com honra!"
```
1. Evento click em #btnAceito
2. botoes.js dispara função registrarResposta('aceito')
3. confirmacao.js chama enviarConfirmacao('aceito')
4. ConfirmacaoAPI.enviar() prepara payload:
   {
       tipo: 'aceito',
       timestamp: ISO,
       professor: 'Prof. Danilo Souza Almeida',
       turma: 'Turma Nina da Hora',
       ano: 2025,
       ...
   }
5. Fetch POST para /api/confirmacao
6. Se sucesso: abre overlayAceito + confetes
7. Se erro: salva em localStorage + retentar
```

### 3. Usuário tenta clicar "Não aceito"
```
1. Mouse entra em #btnNaoAceito
2. botoes.js detecta mouseenter
3. Função fazerBotaoEscapar() acionada
4. Botões trocam de posição (injetar/remover do DOM)
5. Animação swapBump ativada
6. Mensagem rotativa exibida em tooltip
7. Índice de tooltip incrementa para próxima mensagem
8. Clique é ignorado (preventDefault não necessário)
```

### 4. Sincronizar Offline
```
1. Se não houver conexão na requisição
2. confirmacao.js salva em localStorage com chave "confirmacao_TIMESTAMP"
3. Retry automático a cada 30 segundos
4. Quando conexão retorna, respostas pendentes sincronizam
5. localStorage marcado como sincronizado
```

---

## Estrutura de Código

### base.css - Variáveis CSS
```css
:root {
    /* Cores */
    --cor-principal: #001233;
    --cor-secundaria: #0466c8;
    
    /* Tipografia */
    --fonte-serif: 'Cormorant Garamond', serif;
    --fonte-sans: 'DM Sans', sans-serif;
    
    /* Spacing */
    --espaco-base: 1rem;
    --espaco-lg: 1.5rem;
    
    /* Z-index */
    --z-canvas: 1;
    --z-conteudo: 10;
    --z-overlay: 100;
}
```

### componentes.css - Componentes
- `.selo` - Títulos decorativos
- `.hero` - Seção hero principal
- `.foto-anel` - Avatar com animação
- `.carta` - Card glassmorphism
- `.btn` - Botões base
- `.btn-primary` - Botão aceito
- `.btn-danger` - Botão impossível
- `.overlay` - Modal backdrop
- `.tooltip` - Mensagens flutuantes

### responsive.css - Media Queries
```css
@media (max-width: 479px) { /* Mobile */ }
@media (min-width: 480px) and (max-width: 768px) { /* Tablet */ }
@media (min-width: 769px) { /* Desktop */ }
@media (prefers-reduced-motion: reduce) { /* Acessibilidade */ }
@media (hover: none) and (pointer: coarse) { /* Touch devices */ }
```

### animacoes.js - Confetes e Helpers

#### Classe ConfettiAnimator
```javascript
class ConfettiAnimator {
    createConfetti(count = 130)  // Criar confetes
    animate()                     // Loop de animação
    stop()                        // Parar e limpar
}
```

#### Funções Utilitárias
- `mostrarTooltip()` - Exibir tooltip com mensagem
- `abrirOverlay()` / `fecharOverlay()` - Gerenciar modais
- `debounce()` / `throttle()` - Rate limiting
- `ehMobile()` - Detectar dispositivo

### particulas.js - Partículas Flutuantes

#### Classe ParticlesBackground
```javascript
class ParticlesBackground {
    criarParticulas(count = 90)    // Gerar 90 partículas
    animar()                        // Loop de animação
    desenharConexoes()              // Linhas entre próximas
    parar() / iniciar()             // Controle
}
```

Características:
- Repelição por mouse (raio 150px)
- Wrap-around nas bordas
- Conexões dinâmicas entre partículas próximas
- Otimizado para mobile (pause quando documento oculto)

### botoes.js - Lógica de Interação

#### Evento "Aceito"
```javascript
btnAceito.addEventListener('click', () => {
    registrarResposta('aceito');
    abrirOverlay('overlayAceito');
    confettiAnimator.createConfetti(130);
});
```

#### Evento "Não Aceito" (Impossível)
```javascript
btnNaoAceito.addEventListener('mouseenter', () => {
    // Trocar posição DOS BOTÕES
    // Mostrar tooltip com mensagem
    // Incrementar índice
});
```

#### Evento "Pensar"
```javascript
btnPensar.addEventListener('click', () => {
    registrarResposta('pendente');
    abrirOverlay('overlayPensar');
});
```

### confirmacao.js - API REST

#### Classe ConfirmacaoAPI
```javascript
class ConfirmacaoAPI {
    async enviar(tipo, dados)              // Env GET REST
    async realizarRequisicao(metodo, payload)  // Baixo nível
    salvarLocalmente(payload)              // localStorage
    monitorarConexao()                     // Sincronização
    obterHistorico()                       // Consultar salvos
    limparHistorico()                      // Limpar dados
}
```

#### Fluxo de Requisição
```
btnClick → enviarConfirmacao('aceito')
         ↓
         → apiConfirmacao.enviar('aceito', {...})
         ↓
         → realizarRequisicao('POST', payload)
         ↓
         → fetch(url, options)
         ↓
    ┌────┴────┐
    ↓         ↓
 200 OK     Erro
    │         │
    └──┬──────┘
       ↓
 salvarLocalmente() → localStorage[`confirmacao_${timestamp}`]
       ↓
 monitorarConexao() → Tentar resincronizar a cada 30s
```

#### Retry Strategy
- 1ª tentativa: imediata
- 2ª tentativa: aguarda 1s
- 3ª tentativa: aguarda 2s
- Falha: salva em localStorage

---

## Animações CSS

### fadeDown (Entrada de cima)
```css
@keyframes fadeDown {
    from { opacity: 0; transform: translateY(-20px); }
    to { opacity: 1; transform: translateY(0); }
}
```
Aplicado a: `.selo`

### fadeUp (Entrada de baixo com delay)
```css
@keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
```
Aplicado a: múltiplos elementos com `animation-delay` progressivo

### spinSlow (Rotação lenta)
```css
@keyframes spinSlow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
```
Aplicado a: `.foto-anel::before` (anel)
Duração: 3s, infinito

### swapBump (Micro-bounce)
```css
@keyframes swapBump {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
}
```
Aplicado a: `.botoes-container` ao trocar

### popIn (Pop-in rápido)
```css
@keyframes popIn {
    from { opacity: 0; transform: scale(0.8); }
    to { opacity: 1; transform: scale(1); }
}
```
Aplicado a: `.overlay-content`, `.overlay-icon`

### confettiFall (Confetes caindo)
```css
@keyframes confettiFall {
    to {
        transform: translateY(100vh) rotateZ(360deg);
        opacity: 0;
    }
}
```
Aplicado a: partículas de confete (animacoes.js)

---

## Integração com Backend

### Exemplo: Node.js + Express + MongoDB

**Backend (server.js)**:
```javascript
const express = require('express');
const cors = require('cors');
const mongo = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json());

const client = new mongo.MongoClient('mongodb://localhost');
const db = client.db('danilo-convite');
const respostas = db.collection('respostas');

app.post('/api/confirmacao', async (req, res) => {
    const doc = {
        ...req.body,
        ip: req.ip,
        dataCriacao: new Date()
    };
    
    const resultado = await respostas.insertOne(doc);
    
    res.json({
        sucesso: true,
        id: resultado.insertedId,
        mensagem: 'Confirmação registrada'
    });
});

app.listen(3000);
```

**Frontend (confirmacao.js)**:
Alterar `API_CONFIG.baseURL` para:
```javascript
baseURL: 'http://localhost:3000'
// ou em produção:
baseURL: 'https://seu-dominio.com'
```

---

## Acessibilidade

### ARIA Labels
```html
<button aria-label="Aceitar convite de padrinho">...</button>
<button aria-label="Recusar convite (este botão tenta escapar)">...</button>
```

### Navegação por Teclado
- Tab: mover entre botões
- Enter: ativar botão
- Escape: fechar overlay
- Botão "Não aceito": tabindex="-1" (não focável por teclado)

### Contraste de Cores
- Texto branco sobre azul #0466c8: ✅ WCAG AAA
- Texto azul sobre branco: ✅ WCAG AAA

### prefers-reduced-motion
```css
@media (prefers-reduced-motion: reduce) {
    * { animation: none !important; }
}
```

---

## Performance

### Otimizações
1. **CSS Variables**: Reduzem duplicação
2. **Flexbox/Grid**: Sem layout recalc desnecessário
3. **Transform & Opacity**: GPU acceleration
4. **Canvas**: Renderização eficiente de partículas
5. **localStorage**: Funciona offline
6. **Lazy Loading**: Imagens com `loading="lazy"`

### Tamanho de Arquivos (Aproximado)
```
index.html:           ~4 KB
base.css:            ~8 KB
componentes.css:     ~12 KB
responsive.css:      ~8 KB
animacoes.js:        ~10 KB
botoes.js:           ~8 KB
particulas.js:       ~9 KB
confirmacao.js:      ~12 KB
─────────────────────────────
Total:              ~71 KB (não comprimido)
                    ~18 KB (gzip)
```

---

## Troubleshooting Técnico

### Canvas não renderiza
```javascript
// Verificar:
const canvas = document.getElementById('particlesCanvas');
console.log(canvas); // não deve ser null
console.log(canvas?.getContext('2d')); // não deve ser null
```

### Evento de clique não funciona
```javascript
// Verificar addEventListener:
const btn = document.getElementById('btnAceito');
console.log(btn); // verificar se elemento existe
btn.addEventListener('click', (e) => {
    console.log('Clicado!'); // deve aparecer no console
});
```

### Fetch falha silenciosamente
```javascript
// Adicionar logging:
fetch(url, options)
    .then(r => console.log('Response:', r))
    .catch(e => console.error('Erro:', e));
```

### localStorage não funciona
```javascript
// Testar disponibilidade:
try {
    const test = '__test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    console.log('localStorage OK');
} catch (e) {
    console.error('localStorage indisponível:', e);
}
```

---

## Checklist de Desenvolvimento

### Antes de Commit
- ✅ Testar em Chrome, Firefox, Safari
- ✅ Testar em iPhone e Android
- ✅ DevTools Console sem erros
- ✅ Verificar Network tab (requisições)
- ✅ Lighthouse score > 90
- ✅ Testar com conexão lenta (DevTools Throttling)

### Antes de Deploy
- ✅ Minificar CSS/JS
- ✅ Otimizar imagens
- ✅ Verificar CORS
- ✅ Verificar HTTPS
- ✅ Testar API em produção
- ✅ Backup database
- ✅ Monitorar logs

---

## Contato & Suporte

Para questões técnicas, consulte browser console (F12) e verifique:
1. Erros gerais
2. Requisições de rede
3. Dados localStorage
4. Performance metrics

---

**Versão**: 1.0.0  
**Atualizado**: 26 de fevereiro de 2025
