# Guia de Execução do Projeto

Este projeto utiliza **JavaScript (ES Modules)** e uma página HTML como ponto de entrada.

## Passos para executar localmente

### 1. Aceder à pasta do projeto
Abra o Terminal e navegue até à pasta onde o projeto foi extraído.  
Exemplo (note que os espaços no caminho devem ser colocados entre aspas ou escapados com `\`):

```bash
cd "/Volumes/T7/UAb/Curso/4 ano/1 semestre/CG/Efolio A/Figueiredo1903109"
```

### 2. Iniciar um servidor local
Pode usar Python (já incluído no macOS). Execute no Terminal:

```bash
python3 -m http.server 8000
```

### 3. Abrir no browser
No navegador (Chrome, Firefox, Safari, etc.), abra o endereço:

👉 [http://localhost:8000/index.html](http://localhost:8000/index.html)

Assim, o browser irá carregar corretamente os módulos `.mjs`.

---

## Alternativa com Node.js
Se preferir, pode usar o `live-server` do Node.js:

```bash
npm install -g live-server
cd "/Volumes/T7/UAb/Curso/4 ano/1 semestre/CG/Efolio A/Figueiredo1903109"
live-server
```

Este comando abre automaticamente o projeto no navegador com hot-reload.

---

## Notas
- Não abra o `index.html` diretamente com duplo clique, pois os módulos `.mjs` podem ser bloqueados pelo browser por razões de segurança (CORS).
- Certifique-se que tem **Python 3** ou **Node.js** instalado no sistema.
