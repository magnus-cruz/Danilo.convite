# 🎓 Convite de Formatura - Prof. Danilo Souza Almeida

Página web elegante, responsiva (mobile-first) e totalmente interativa para convidar o Prof. Danilo Souza Almeida a ser padrinho de formatura da Turma Nina da Hora – 2025.

## 📋 Índice

1. [Características](#características)
2. [Estrutura de Arquivos](#estrutura-de-arquivos)
3. [Como Usar](#como-usar)
4. [Customização](#customização)
5. [API REST](#api-rest)
6. [Responsividade](#responsividade)
7. [Animações](#animações)
8. [Acessibilidade](#acessibilidade)

---

## ✨ Características

### 🎨 Identidade Visual
- **Paleta**: Azul marinho elegante (#001233 → #0466c8)
- **Tipografia**: Cormorant Garamond (títulos) + DM Sans (UI)
- **Ícones**: Font Awesome 6.5.1 (fas)
- **Atmosfera**: Luxuosa, elegante e emotiva

### 🌟 Componentes
- ✅ Canvas com partículas animadas flutuantes
- ✅ Hero section com título destacado e eyebrow
- ✅ Ícones Font Awesome para decoração e ações
- ✅ Foto circular com anel rotativo (placeholder)
- ✅ Card com glassmorphism e aspas decorativas
- ✅ Botões interativos especiais com divider visual
- ✅ Overlays simplificados com confetes
- ✅ Responsividade 100% mobile-first
- ✅ Sistema offline-first

### 🎯 Botão "Impossível"
O botão "Não aceito esta honra" troca de posição ao tentar clicar, exibe mensagens rotativas e nunca pode ser selecionado - é totalmente imersivo!

---

## 📁 Estrutura de Arquivos

```
Danilo.convite/
├── index.html                    ← Página HTML principal
├── README.md                     ← Este arquivo
├── Styles/
│   ├── CSS/
│   │   ├── base.css             ← Variáveis e tipografia
│   │   ├── componentes.css      ← Estilos dos componentes
│   │   └── responsive.css       ← Media queries
│   └── JS/
│       └── animacoes.js         ← Confetes
├── Script/
│   └── JS/
│       ├── botoes.js            ← Lógica de botões
│       └── particulas.js        ← Canvas de partículas
└── APIs REST/
    └── confirmacao.js           ← API REST
```

---

## 🚀 Como Usar

### 1. Abrir a Página
```bash
# Com Python
python -m http.server 8000

# Com Node.js
npx http-server
```
Acesse: `http://localhost:8000`

### 2. Configurar API
Edite `APIs REST/confirmacao.js`:
```javascript
const API_CONFIG = {
    baseURL: 'https://seu-backend.com/api',
    endpoints: { confirmacao: '/confirmacao' },
};
```

### 3. Funciona Offline!
- Respostas são salvas em localStorage
- Sincronizam automaticamente quando online

---

## 🎨 Customização

### Alterar Cores
Edite `Styles/CSS/base.css`:
```css
:root {
    --cor-principal: #001233;
    --cor-secundaria: #0466c8;
}
```

### Alterar Mensagens
Edite `Script/JS/botoes.js`:
```javascript
const mensagensTooltip = [
    'Sua mensagem aqui 😄',
];
```

---

## 🔌 API REST

Estrutura de requisição:
```javascript
POST /api/confirmacao
{
    "tipo": "aceito",
    "timestamp": "2025-02-26T10:30:00Z",
    "professor": "Prof. Danilo Souza Almeida",
    "turma": "Turma Nina da Hora",
    "ano": 2025
}
```

---

## 📱 Responsividade

| Breakpoint | Ajustes |
|-----------|---------|
| < 480px | Botões empilhados |
| 480–768px | Botões lado a lado |
| > 768px | Layout desktop |

---

## 🎬 Animações

- **fadeDown/fadeUp**: Entradas progressivas
- **spinSlow**: Anel rotativo
- **swapBump**: Troca de botões
- **popIn**: Overlays
- **Partículas**: 90 flutuantes
- **Confetes**: 130 caindo

---

## ♿ Acessibilidade

- ✅ ARIA labels
- ✅ Navegação por teclado
- ✅ Focus visível
- ✅ Respeito a prefers-reduced-motion
- ✅ Alt texts em imagens

---

## 🌍 Browser Support

Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ ✅

---

## 🐛 Troubleshooting

**Confetes não aparecem?**
- Verifique se `animacoes.js` está carregado

**Partículas sumem no mobile?**
- Confirme viewport meta tag

**API não funciona?**
- Verifique CORS no backend
- Confirme URL em `confirmacao.js`

---

## 📊 Info do Projeto

**Versão**: 1.0.0  
**Última atualização**: 26 de fevereiro de 2025  
**Status**: Pronto para produção

🎓 Turma Nina da Hora 2025 - Com admiração ao Prof. Danilo Souza Almeida.
