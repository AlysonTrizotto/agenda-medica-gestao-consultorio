# Arquitetura do Sistema - Agenda Médica

## Visão Geral

Sistema de gestão de consultório médico com compartilhamento de histórico médico entre clínicas, desenvolvido com arquitetura moderna e escalável.

## Stack Tecnológica

### Backend
- **PHP**: 8.3.12
- **Framework**: Laravel 12
- **Database**: PostgreSQL 15
- **Cache/Sessions**: Redis 7
- **Queue**: Redis Queue Driver

### Frontend
- **Framework**: React 19
- **Language**: TypeScript 5.x
- **Bridge**: Inertia.js 2.0
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS 4
- **Build Tool**: Vite 7
- **State Management**: React Context + Hooks

### Infraestrutura
- **Containerização**: Docker + Docker Compose
- **Web Server**: Nginx (proxy reverso)
- **Storage**: S3-compatible (MinIO para desenvolvimento)

## Arquitetura em Camadas

```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                    │
│  React 19 + TypeScript + Inertia.js + shadcn/ui        │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                      │
│  Controllers + Form Requests + Resources + Middleware   │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│                    DOMAIN LAYER                          │
│  Services + Actions + DTOs + Domain Models              │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│                 INFRASTRUCTURE LAYER                     │
│  Repositories + External APIs + Queue Jobs              │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│                      DATA LAYER                          │
│         PostgreSQL + Redis + File Storage               │
└─────────────────────────────────────────────────────────┘
```

## Padrões Arquiteturais

### 1. Domain-Driven Design (DDD)
Organização por domínios de negócio:
- **Agendamento**: Gestão de consultas e horários
- **Pacientes**: Cadastro e histórico médico
- **Médicos**: Cadastro e agenda profissional
- **Clínica**: Configurações e gestão
- **Teleconsulta**: Videochamadas e gravações
- **Financeiro**: Controle de pagamentos e relatórios
- **Documentos**: Receituários, laudos e guias

### 2. Repository Pattern
Abstração da camada de dados para facilitar testes e manutenção.

### 3. Service Layer
Lógica de negócio complexa isolada em services reutilizáveis.

### 4. Command Pattern (Actions)
Ações específicas encapsuladas em classes single-purpose.

### 5. API Resources
Transformação de dados do backend para frontend de forma consistente.

## Fluxo de Requisição

```
┌──────────┐
│  Client  │
│ (Browser)│
└────┬─────┘
     │ HTTP Request
     ↓
┌────────────┐
│   Nginx    │ ← Proxy Reverso
└────┬───────┘
     │
     ↓
┌─────────────────┐
│ Laravel Router  │ ← routes/web.php
└────┬────────────┘
     │
     ↓
┌─────────────────┐
│  Middleware     │ ← Auth, CORS, etc.
└────┬────────────┘
     │
     ↓
┌─────────────────┐
│  Controller     │ ← Validates Request
└────┬────────────┘
     │
     ↓
┌─────────────────┐
│   Service       │ ← Business Logic
└────┬────────────┘
     │
     ↓
┌─────────────────┐
│  Repository     │ ← Data Access
└────┬────────────┘
     │
     ↓
┌─────────────────┐
│   Database      │
└─────────────────┘
     │
     ↓ (Response)
┌─────────────────┐
│ Inertia.js      │ ← Retorna props para React
└────┬────────────┘
     │
     ↓
┌─────────────────┐
│ React Component │ ← Renderiza UI
└─────────────────┘
```

## Segurança

### Autenticação
- Laravel Fortify (session-based)
- CSRF Protection
- Rate Limiting

### Autorização
- Laravel Policies
- Gate-based permissions
- Role-Based Access Control (RBAC)

### Proteção de Dados
- Criptografia de dados sensíveis (histórico médico)
- LGPD compliance
- Audit Logs

### API Externa
- OAuth 2.0 para API RNDS
- Token-based authentication
- Request signing

## Escalabilidade

### Horizontal Scaling
- Stateless application (sessions no Redis)
- Load balancer ready
- Database connection pooling

### Vertical Scaling
- Queue workers para tarefas assíncronas
- Cache estratégico (Redis)
- Database indexing

### Performance
- Eager loading para evitar N+1 queries
- Asset optimization (Vite)
- CDN para assets estáticos
- Database query optimization

## Monitoramento

### Logs
- Laravel Log (monolog)
- Structured logging
- Error tracking (Sentry/Bugsnag)

### Métricas
- Application Performance Monitoring (APM)
- Database query performance
- Queue monitoring

### Health Checks
- `/health` endpoint
- Database connectivity
- Redis connectivity
- External APIs status

## Integrações Externas

### API RNDS (Rede Nacional de Dados em Saúde)
- Consumo de histórico médico SUS
- Autenticação gov.br
- Rate limiting e retry logic

### Telemedicina
- WebRTC para videochamadas
- Gravação e armazenamento em nuvem
- Qualidade de vídeo adaptativa

### Pagamentos (Futura)
- Integração com gateways de pagamento
- Webhooks para confirmação

## Backup e Disaster Recovery

### Estratégia de Backup
- Backup diário do PostgreSQL
- Retenção de 30 dias
- Backup de arquivos (storage)

### Disaster Recovery
- Recovery Point Objective (RPO): 24h
- Recovery Time Objective (RTO): 4h
- Documentação de procedimentos

## Ambientes

### Development
- Docker local
- Hot reload (Vite HMR)
- Debug habilitado

### Staging
- Ambiente de homologação
- Dados sintéticos
- Testes de integração

### Production
- Multi-container deployment
- Load balancer
- Auto-scaling (futuro)
- Monitoramento 24/7
