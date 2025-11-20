# 🏥 Agenda Médica - Sistema de Gestão de Consultório Médico

Sistema completo de gestão de consultório médico com compartilhamento de histórico médico entre clínicas, desenvolvido com Laravel 12, React 19, TypeScript e Inertia.js 2.

> **⚡ Performance:** Sistema otimizado com **Laravel Octane + FrankenPHP** para alta performance (2-4x mais rápido que PHP-FPM tradicional)

## 📋 Sobre o Projeto

Sistema web para controle de agenda médica e gestão de consultório com foco em:
- **Compartilhamento de histórico médico** entre clínicas diferentes (diferencial competitivo)
- Integração com **API RNDS** (Rede Nacional de Dados em Saúde - Gov.br)
- **Telemedicina** com videochamadas e gravação
- Emissão de documentos médicos com assinatura digital
- Gestão financeira e relatórios

## 🚀 Tecnologias

### Backend
- **PHP 8.3.12**
- **Laravel 12**
- **Laravel Octane** (FrankenPHP - High Performance)
- **PostgreSQL 15**
- **Redis 7** (cache e filas)

### Frontend
- **React 19**
- **TypeScript 5**
- **Inertia.js 2.0**
- **shadcn/ui** (componentes)
- **Tailwind CSS 3**
- **Vite 7**

### Infraestrutura
- **Docker & Docker Compose**
- **Nginx**
- **MinIO** (storage S3-compatible)
- **MailHog** (teste de emails)

## 📦 Pré-requisitos

- **Docker** >= 24.0
- **Docker Compose** >= 2.20

**Nenhuma instalação adicional é necessária!** Tudo roda em containers Docker.

## 🛠️ Instalação e Configuração

### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
cd agenda-medica_gestao_consultorio_medico
```

### 2. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Ajuste as variáveis no `.env` se necessário (as padrões já funcionam para desenvolvimento).

### 3. Inicie os containers Docker

```bash
docker-compose up -d
```

**Primeira vez?** O processo pode demorar 5-10 minutos:
- Build das imagens Docker
- Instalação do Composer (PHP dependencies)
- Instalação do NPM (Node dependencies)
- Compilação do frontend (Vite)

### 4. Configure o Laravel

```bash
# Entre no container da aplicação
docker-compose exec app bash

# Gere a chave da aplicação
php artisan key:generate

# Execute as migrations
php artisan migrate

# Crie link simbólico para storage
php artisan storage:link

# Saia do container
exit
```

### 5. Acesse a aplicação

| URL | Descrição |
|-----|-----------|
| **http://localhost** | Aplicação Laravel (Frontend + Backend) |
| **http://localhost/about** | Informações do sistema |
| **http://localhost/test** | Health check (JSON) |
| **http://localhost:5173** | Vite Dev Server (HMR - apenas modo dev) |
| **http://localhost:8025** | MailHog (Emails de teste) |
| **http://localhost:9001** | MinIO Console (Storage) |

**💡 Nota:** Em **modo dev**, o Laravel detecta automaticamente o Vite dev server (porta 5173) e habilita HMR. Em **modo prod**, serve os assets compilados de `public/build/`.

---

## 🎯 Scripts Automatizados

Para facilitar o gerenciamento dos ambientes, use os scripts disponíveis em `/scripts`:

### 🛠️ Modo Desenvolvimento (com hot reload)

**Windows (PowerShell):**
```powershell
.\scripts\dev.ps1
```

**Linux/Mac:**
```bash
bash scripts/dev.sh
```

- Inicia Vite dev server (hot reload)
- Disponível em `http://localhost`
- HMR em `http://localhost:5173`

---

### 🚀 Modo Produção (com build otimizado)

**Windows (PowerShell):**
```powershell
.\scripts\prod.ps1
```

**Linux/Mac:**
```bash
bash scripts/prod.sh
```

- Usa build de produção otimizado
- Ideal para testes via ngrok
- Container `node` NÃO inicia automaticamente

---

### 📦 Gerar Build de Produção

**Windows (PowerShell):**
```powershell
.\scripts\build.ps1
```

**Linux/Mac:**
```bash
bash scripts/build.sh
```

- Compila frontend com Vite
- Otimiza assets (minificação, tree-shaking)
- Gera arquivos em `public/build/`

---

### 📘 Comandos Manuais

Se preferir controle manual:

**Desenvolvimento:**
```bash
docker compose --profile dev up -d
```

**Produção:**
```bash
docker compose up -d  # Sem --profile dev
```

**Build manual:**
```bash
docker compose up -d node
docker compose exec node npm run build
docker compose stop node
rm -f public/hot  # Linux/Mac
Remove-Item -Force public/hot  # Windows
docker compose restart app nginx
```

📖 **Veja mais detalhes em:** [docs/DOCKER_COMPOSE_USAGE.md](./docs/DOCKER_COMPOSE_USAGE.md)

---

## 📚 Documentação

### Documentação de Arquitetura (`/docs`)

- **[01-ARQUITETURA.md](./docs/01-ARQUITETURA.md)** - Arquitetura do sistema
- **[02-DOMINIOS.md](./docs/02-DOMINIOS.md)** - Domínios e entidades
- **[03-ESTRUTURA-PROJETO.md](./docs/03-ESTRUTURA-PROJETO.md)** - Estrutura de diretórios
- **[04-CONVENCOES-CODIGO.md](./docs/04-CONVENCOES-CODIGO.md)** - Padrões de código
- **[05-LARAVEL-OCTANE.md](./docs/05-LARAVEL-OCTANE.md)** - Laravel Octane (High Performance)

### Guia de Desenvolvimento

📖 **[DESENVOLVIMENTO.md](./DESENVOLVIMENTO.md)** - Guia completo para iniciar o desenvolvimento

**Contém:**
- Roadmap de funcionalidades por fase
- Estrutura de código recomendada
- Próximos passos sugeridos
- Bibliotecas e ferramentas úteis
- Workflow de desenvolvimento

## 🔧 Comandos Úteis

### Docker (PHP-FPM Tradicional)

```bash
# Subir containers
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar containers
docker-compose down

# Rebuild (após mudanças no Dockerfile)
docker-compose up -d --build

# Limpar tudo (CUIDADO: apaga volumes/dados)
docker-compose down -v
```

### 🚀 Laravel Octane (High Performance)

```bash
# Usar script helper (RECOMENDADO)
octane.bat           # Windows
./octane.sh          # Linux/Mac

# Ou manual
docker-compose -f docker-compose.octane.yml up -d
docker-compose -f docker-compose.octane.yml logs -f octane
docker-compose -f docker-compose.octane.yml down
```

**Acesso Octane:** `http://localhost:8000`  
**Performance:** 2-4x mais rápido que PHP-FPM

📖 **Documentação completa:** [docs/05-LARAVEL-OCTANE.md](./docs/05-LARAVEL-OCTANE.md)

### Laravel (dentro do container)

```bash
# Entrar no container
docker-compose exec app bash

# Migrations
php artisan migrate
php artisan migrate:fresh --seed  # Reset + seed

# Cache
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Testes
php artisan test
```

### Frontend

```bash
# Dentro do container node (já roda automaticamente)
npm run dev     # Desenvolvimento (HMR)
npm run build   # Produção
npm run preview # Preview do build
```

## 🏗️ Estrutura do Projeto

```
agenda-medica/
├── app/                    # Código PHP
│   ├── Domain/            # Camada de domínio (DDD)
│   ├── Http/              # Controllers, Requests, Resources
│   ├── Models/            # Eloquent Models
│   └── Services/          # Business Logic
├── docker/                # Configurações Docker
├── docs/                  # Documentação
├── resources/
│   ├── css/              # Estilos (Tailwind)
│   ├── js/               # React + TypeScript
│   │   ├── Components/   # Componentes React
│   │   ├── Pages/        # Páginas Inertia
│   │   ├── Types/        # TypeScript types
│   │   └── Lib/          # Utilities
│   └── views/            # Blade templates
├── routes/               # Rotas
└── tests/                # Testes
```

## Testes

```bash
# Testes PHP
docker-compose exec app php artisan test

# Testes com coverage
docker-compose exec app php artisan test --coverage

# Testes TypeScript
docker-compose exec node npm run type-check
```

## 🔐 Segurança

- Autenticação Laravel Fortify
- CSRF Protection
- Rate Limiting
- Criptografia de dados sensíveis
- LGPD compliant
- Políticas de autorização

## 🤝 Contribuindo

1. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
2. Commit suas mudanças seguindo [Conventional Commits](./docs/04-CONVENCOES-CODIGO.md)
3. Push para a branch (`git push origin feature/nova-funcionalidade`)
4. Abra um Pull Request

## 📝 Roadmap

### Fase 1 - MVP (Atual)
- [x] Configuração base Docker
- [x] Estrutura Laravel + React + Inertia
- [ ] Autenticação e autorização
- [ ] CRUD de pacientes
- [ ] Agenda básica

### Fase 2
- [ ] Integração API RNDS
- [ ] Histórico médico compartilhado
- [ ] Telemedicina (WebRTC)
- [ ] Emissão de documentos

### Fase 3
- [ ] Relatórios financeiros
- [ ] Notificações (email/SMS)
- [ ] App mobile (React Native)

## 📄 Licença

Este projeto é proprietário e confidencial.

## 👥 Equipe

Desenvolvido como projeto acadêmico - São José dos Pinhais, Março/2023.

---

**Precisa de ajuda?** Consulte a [documentação completa](./docs/) ou abra uma issue.
