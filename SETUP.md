# Setup e Deploy - Convite de Formatura

## 🚀 Para Começar (Desenvolvimento Local)

### 1. Verificar Navegador Compatível
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### 2. Abrir em Servidor Local

**Com Python 3** (recomendado):
```bash
cd /home/magnus/Documentos/Documentos\ na\ Web/Trabalho/Danilo.convite
python -m http.server 8000
```
Acesse: `http://localhost:8000`

**Com Node.js**:
```bash
npm install -g http-server
http-server
```

**Com VS Code**:
1. Instalar extensão "Live Server"
2. Right-click em index.html
3. Selecionar "Open with Live Server"

### 3. Testar em Smartphone
1. Descubra seu IP local: `ipconfig getifaddr en0` (Mac) ou `hostname -I` (Linux)
2. Acesse em outro dispositivo: `http://SEU_IP:8000`
3. Ou use ferramentas como:
   - [ngrok](https://ngrok.com/) - para expor portais
   - [Tunnelier](https://www.bitvise.com/tunnelier) - SSH tunnel

---

## 🌐 Deploy em Produção

### Opção 1: GitHub Pages (Gratuito)

```bash
# 1. Criar repositório no GitHub
git init
git add .
git commit -m "Initial commit: Convite de Formatura"
git branch -M main
git remote add origin https://github.com/seu-usuario/danilo-convite.git
git push -u origin main

# 2. Ativar GitHub Pages em Settings → Pages
# Branch: main
# Folder: / (root)

# A página estará em: https://seu-usuario.github.io/danilo-convite/
```

### Opção 2: Netlify (Deploy Fácil)

```bash
# 1. Instalar CLI
npm install -g netlify-cli

# 2. Deploy
netlify deploy --prod

# 3. Ou arrastar pasta no site netlify.com
```

### Opção 3: Vercel

```bash
npm install -g vercel
vercel --prod
```

### Opção 4: Seu Próprio Servidor (VPS)

**Com Nginx**:
```nginx
server {
    listen 80;
    server_name seu-dominio.com;
    
    root /var/www/danilo-convite;
    index index.html;
    
    location / {
        try_files $uri $uri/ =404;
    }
    
    # CORS para API
    location /api {
        proxy_pass http://seu-backend:8080;
        add_header Access-Control-Allow-Origin * always;
    }
}
```

**Com Apache**:
```apache
<VirtualHost *:80>
    ServerName seu-dominio.com
    DocumentRoot /var/www/danilo-convite
    
    <Directory /var/www/danilo-convite>
        AllowOverride All
        Require all granted
    </Directory>
    
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^ index.html [QSA,L]
</VirtualHost>
```

**Com Docker** (recomendado):
```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
# Build
docker build -t danilo-convite:latest .

# Run
docker run -p 80:80 danilo-convite:latest
```

---

## 🔌 Configurar API Backend

### Backend Node.js Express
```javascript
// server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Conexão MongoDB
mongoose.connect('mongodb://localhost/danilo-convite');

// Schema
const respostaSchema = new mongoose.Schema({
    tipo: String,
    professor: String,
    turma: String,
    ano: Number,
    timestamp: { type: Date, default: Date.now },
    ip: String,
    userAgent: String
});

const Resposta = mongoose.model('Resposta', respostaSchema);

// Routes
app.post('/api/confirmacao', async (req, res) => {
    try {
        const resposta = new Resposta(req.body);
        resposta.ip = req.ip;
        await resposta.save();
        
        res.json({
            sucesso: true,
            id: resposta._id,
            mensagem: 'Confirmação registrada com sucesso'
        });
    } catch (erro) {
        res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao registrar: ' + erro.message
        });
    }
});

app.get('/api/confirmacao', async (req, res) => {
    const respostas = await Resposta.find();
    res.json({ sucesso: true, dados: respostas });
});

app.listen(3000, () => console.log('API rodando em :3000'));
```

### Backend Python Flask
```python
# app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from datetime import datetime

app = Flask(__name__)
CORS(app)

# MongoDB
client = MongoClient('mongodb://localhost:27017/')
db = client['danilo-convite']
collection = db['respostas']

@app.route('/api/confirmacao', methods=['POST'])
def registrar_confirmacao():
    try:
        dados = request.get_json()
        dados['timestamp'] = datetime.now()
        dados['ip'] = request.remote_addr
        
        resultado = collection.insert_one(dados)
        
        return jsonify({
            'sucesso': True,
            'id': str(resultado.inserted_id),
            'mensagem': 'Confirmação registrada com sucesso'
        })
    except Exception as e:
        return jsonify({
            'sucesso': False,
            'mensagem': f'Erro: {str(e)}'
        }), 500

@app.route('/api/confirmacao', methods=['GET'])
def listar_confirmacoes():
    respostas = list(collection.find({}, {'_id': 0}))
    return jsonify({'sucesso': True, 'dados': respostas})

if __name__ == '__main__':
    app.run(debug=True, port=3000)
```

### Backend Java Spring Boot
Veja `Script/JV/RegistroResposta.java`

---

## 🔐 CORS - Comunicação com API

### Problema: "No 'Access-Control-Allow-Origin' header"
**Solução no Backend**:

**Node.js**:
```javascript
const cors = require('cors');
app.use(cors({
    origin: 'https://seu-dominio.com',
    credentials: true
}));
```

**Python**:
```python
from flask_cors import CORS
CORS(app, origins=['https://seu-dominio.com'])
```

**Java/Spring**:
```java
@Configuration
public class CorsConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                    .allowedOrigins("https://seu-dominio.com")
                    .allowedMethods("GET", "POST", "DELETE")
                    .allowCredentials(true);
            }
        };
    }
}
```

---

## 📊 Monitoramento & Analytics

### Google Analytics
```html
<!-- Adicionar em index.html antes de </head> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'GA_ID', {
    cookie_flags: 'SameSite=None;Secure'
});
</script>
```

### Sentry (Error Tracking)
```javascript
// Adicionar em index.html ou animacoes.js
<script src="https://browser.sentry-cdn.com/7.0.0/bundle.min.js"></script>
<script>
Sentry.init({
    dsn: 'https://SEU_DSN@sentry.io/PROJECT_ID',
    tracesSampleRate: 1.0,
});
</script>
```

---

## ⚡ Otimizações

### 1. Minificar CSS/JS
```bash
# Com Node.js
npm install -g minify

minify Styles/CSS/*.css > dist/styles.min.css
minify Script/JS/*.js > dist/scripts.min.js
```

### 2. Comprimir Imagens
```bash
# Com ImageMagick
convert image.png -resize 800x600 -quality 85 image-optimized.png
```

### 3. Cache Busting
```html
<link rel="stylesheet" href="styles.css?v=1.0.0">
<script src="script.js?v=1.0.0"></script>
```

### 4. Lazy Loading
```html
<img src="loading.gif" data-src="foto-real.jpg" loading="lazy" alt="Foto">
```

---

## 🔒 Segurança

### HTTPS Obrigatório
```bash
# Usar Let's Encrypt com Certbot
sudo certbot certonly --standalone -d seu-dominio.com
```

### Content Security Policy
```html
<meta http-equiv="Content-Security-Policy" content="
    default-src 'self';
    script-src 'self' https://fonts.googleapis.com;
    style-src 'self' https://fonts.googleapis.com;
    img-src 'self' data:;
    font-src https://fonts.gstatic.com;
">
```

### Validar Input no Backend
```javascript
// Node.js com joi
const schema = Joi.object({
    tipo: Joi.string().valid('aceito', 'pendente').required(),
    professor: Joi.string().required(),
    turma: Joi.string().required(),
    ano: Joi.number().integer().required()
});

const { error, value } = schema.validate(req.body);
if (error) return res.status(400).json({ erro: error.details });
```

---

## 📱 Domínio Customizado

### Registrar Domínio
- Godaddy, Namecheap, HostGator, etc.

### Apontar para Netlify
DNS Settings:
```
Name: @
Type: A
Value: 75.2.60.5

Name: www
Type: CNAME
Value: seu-site.netlify.app
```

### Apontar para GitHub Pages
DNS Settings:
```
Name: @
Type: A
Value: 185.199.108.153
           185.199.109.153
           185.199.110.153
           185.199.111.153

Name: www
Type: CNAME
Value: seu-usuario.github.io
```

---

## ✅ Checklist de Deploy

- [ ] Testar em múltiplos navegadores
- [ ] Testar em mobile (iPhone, Android)
- [ ] Verificar HTTPS funcionando
- [ ] Configurar CORS corretamente
- [ ] API retornando dados corretamente
- [ ] Validar localStorage funcionando
- [ ] Testar modo offline
- [ ] Configurar analytics
- [ ] Revisar código no console
- [ ] Testar acessibilidade
- [ ] Configurar email de notificação
- [ ] Backup da base de dados
- [ ] Monitorar logs de erro
- [ ] Configurar CDN (opcional)

---

## 🐛 Debugging

### Chrome DevTools
1. Pressione F12
2. Aba "Console" - veja mensagens
3. Aba "Network" - veja requisições
4. Aba "Application" → localStorage - veja dados salvos
5. Aba "Performance" - verifique velocidade

### Testar API
```bash
# Com curl
curl -X POST http://localhost:3000/api/confirmacao \
  -H "Content-Type: application/json" \
  -d '{"tipo":"aceito","professor":"Prof. Danilo","turma":"Nina","ano":2025}'

# Com Postman/Insomnia
# Criar requisição POST para /api/confirmacao com body JSON
```

---

## 📞 Suporte Técnico

- Abra browser DevTools (F12)
- Verifique console para erros
- Consulte README.md para troubleshooting
- Verifique estrutura de pastas

---

**Última atualização**: 26 de fevereiro de 2025
