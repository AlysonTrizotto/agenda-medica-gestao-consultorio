# Estrutura do Projeto - Agenda Médica

## Organização de Diretórios

```
agenda-medica/
├── app/
│   ├── Actions/                    # Ações específicas (Command Pattern)
│   │   ├── Appointments/
│   │   ├── Patients/
│   │   └── Teleconsultation/
│   ├── Console/                    # Comandos Artisan
│   ├── Data/                       # DTOs (Data Transfer Objects)
│   │   ├── Appointments/
│   │   └── Patients/
│   ├── Domain/                     # Camada de Domínio (DDD)
│   │   ├── Appointments/
│   │   │   ├── Models/
│   │   │   ├── Repositories/
│   │   │   ├── Services/
│   │   │   └── Events/
│   │   ├── Patients/
│   │   ├── Clinics/
│   │   ├── Doctors/
│   │   ├── Documents/
│   │   ├── Financial/
│   │   └── Teleconsultation/
│   ├── Exceptions/                 # Exceções customizadas
│   ├── Http/
│   │   ├── Controllers/            # Controllers (por domínio)
│   │   │   ├── Api/                # API REST (futuro)
│   │   │   ├── Appointments/
│   │   │   ├── Patients/
│   │   │   ├── Clinics/
│   │   │   └── Auth/
│   │   ├── Middleware/
│   │   ├── Requests/               # Form Requests (Validação)
│   │   │   ├── Appointments/
│   │   │   └── Patients/
│   │   └── Resources/              # API Resources (Transformação)
│   │       ├── Appointments/
│   │       └── Patients/
│   ├── Models/                     # Eloquent Models
│   │   ├── Appointment.php
│   │   ├── Patient.php
│   │   ├── Clinic.php
│   │   └── User.php
│   ├── Observers/                  # Model Observers
│   ├── Policies/                   # Authorization Policies
│   ├── Providers/
│   └── Services/                   # Business Logic Services
│       ├── ExternalApi/
│       │   ├── RndsApiService.php
│       │   └── WebRtcService.php
│       └── Storage/
├── bootstrap/
├── config/
│   ├── auth.php
│   ├── database.php
│   ├── fortify.php                 # Configuração Fortify
│   ├── inertia.php                 # Configuração Inertia
│   └── services.php                # API Keys externas
├── database/
│   ├── factories/
│   ├── migrations/
│   │   ├── 2024_01_01_000001_create_clinics_table.php
│   │   ├── 2024_01_01_000002_create_patients_table.php
│   │   ├── 2024_01_01_000003_create_appointments_table.php
│   │   └── ...
│   └── seeders/
│       ├── DatabaseSeeder.php
│       ├── ClinicSeeder.php
│       └── UserSeeder.php
├── docker/                         # Configurações Docker
│   ├── nginx/
│   │   ├── Dockerfile
│   │   └── default.conf
│   ├── php/
│   │   ├── Dockerfile
│   │   └── php.ini
│   └── postgres/
│       └── init.sql
├── docs/                           # Documentação
│   ├── 01-ARQUITETURA.md
│   ├── 02-DOMINIOS.md
│   ├── 03-ESTRUTURA-PROJETO.md
│   ├── 04-CONVENCOES-CODIGO.md
│   ├── 05-API-RNDS.md
│   └── 06-DEPLOYMENT.md
├── public/
│   ├── index.php
│   └── storage/                    # Symlink para storage/app/public
├── resources/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   ├── app.tsx                 # Entry point React
│   │   ├── bootstrap.ts
│   │   ├── Components/             # Componentes React
│   │   │   ├── ui/                 # shadcn/ui components
│   │   │   │   ├── button.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   ├── calendar.tsx
│   │   │   │   └── ...
│   │   │   ├── Layout/
│   │   │   │   ├── AuthenticatedLayout.tsx
│   │   │   │   ├── GuestLayout.tsx
│   │   │   │   └── Sidebar.tsx
│   │   │   └── Features/
│   │   │       ├── Appointments/
│   │   │       │   ├── AppointmentCalendar.tsx
│   │   │       │   ├── AppointmentForm.tsx
│   │   │       │   └── AppointmentList.tsx
│   │   │       ├── Patients/
│   │   │       │   ├── PatientForm.tsx
│   │   │       │   ├── PatientList.tsx
│   │   │       │   └── MedicalHistory.tsx
│   │   │       └── Teleconsultation/
│   │   │           ├── VideoRoom.tsx
│   │   │           └── WaitingRoom.tsx
│   │   ├── Hooks/                  # Custom React Hooks
│   │   │   ├── useAppointments.ts
│   │   │   ├── usePatients.ts
│   │   │   └── useWebRTC.ts
│   │   ├── Lib/                    # Utilitários
│   │   │   ├── api.ts
│   │   │   ├── utils.ts
│   │   │   └── cn.ts               # classNames utility
│   │   ├── Pages/                  # Páginas Inertia
│   │   │   ├── Auth/
│   │   │   │   ├── Login.tsx
│   │   │   │   ├── Register.tsx
│   │   │   │   └── ForgotPassword.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Appointments/
│   │   │   │   ├── Index.tsx
│   │   │   │   ├── Create.tsx
│   │   │   │   └── Show.tsx
│   │   │   ├── Patients/
│   │   │   │   ├── Index.tsx
│   │   │   │   ├── Create.tsx
│   │   │   │   ├── Edit.tsx
│   │   │   │   └── Show.tsx
│   │   │   └── Settings/
│   │   │       ├── Profile.tsx
│   │   │       └── Clinic.tsx
│   │   ├── Types/                  # TypeScript Types
│   │   │   ├── models.d.ts
│   │   │   ├── inertia.d.ts
│   │   │   └── global.d.ts
│   │   └── utils/
│   └── views/
│       └── app.blade.php           # Template base Inertia
├── routes/
│   ├── api.php                     # Rotas API (futuro)
│   ├── channels.php                # Broadcasting
│   ├── console.php
│   └── web.php                     # Rotas principais
├── storage/
│   ├── app/
│   │   ├── private/                # Documentos médicos (criptografados)
│   │   ├── public/                 # Assets públicos
│   │   └── recordings/             # Gravações de teleconsultas
│   ├── framework/
│   ├── logs/
│   └── testing/
├── tests/
│   ├── Feature/                    # Testes de integração
│   │   ├── Appointments/
│   │   │   ├── CreateAppointmentTest.php
│   │   │   └── CancelAppointmentTest.php
│   │   └── Patients/
│   │       └── CreatePatientTest.php
│   ├── Unit/                       # Testes unitários
│   │   ├── Services/
│   │   └── Actions/
│   └── TestCase.php
├── .env                            # Variáveis de ambiente
├── .env.example
├── .gitignore
├── artisan
├── composer.json
├── composer.lock
├── docker-compose.yml              # Orquestração Docker
├── Dockerfile                      # Container principal
├── package.json
├── phpunit.xml
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json                   # Configuração TypeScript
├── vite.config.ts                  # Configuração Vite
└── README.md
```

## Estrutura Frontend (React + TypeScript)

### Organização de Componentes

```typescript
// resources/js/Components/

ui/                          // shadcn/ui base components
├── button.tsx
├── dialog.tsx
├── input.tsx
├── label.tsx
├── select.tsx
├── calendar.tsx
├── date-picker.tsx
└── ...

Layout/                      // Layouts da aplicação
├── AuthenticatedLayout.tsx  // Layout autenticado
├── GuestLayout.tsx          // Layout público
├── Sidebar.tsx              // Menu lateral
└── Header.tsx               // Cabeçalho

Features/                    // Componentes por domínio
├── Appointments/
│   ├── AppointmentCalendar.tsx
│   ├── AppointmentForm.tsx
│   ├── AppointmentList.tsx
│   └── AppointmentCard.tsx
├── Patients/
│   ├── PatientForm.tsx
│   ├── PatientList.tsx
│   ├── PatientCard.tsx
│   └── MedicalHistory/
│       ├── HistoryTimeline.tsx
│       └── HistoryEntry.tsx
└── Teleconsultation/
    ├── VideoRoom.tsx
    ├── WaitingRoom.tsx
    └── Controls.tsx
```

### Pages (Inertia.js)

```typescript
// resources/js/Pages/

// Cada página é um componente React que recebe props do backend
// via Inertia.js

Dashboard.tsx
├── Props: { 
│     appointments: Appointment[]
│     stats: DashboardStats 
│   }
└── Renderiza: Overview do dia

Appointments/
├── Index.tsx              // Lista de agendamentos
├── Create.tsx             // Formulário novo agendamento
├── Edit.tsx               // Editar agendamento
└── Show.tsx               // Detalhes do agendamento

Patients/
├── Index.tsx              // Lista de pacientes
├── Create.tsx             // Cadastro de paciente
├── Edit.tsx               // Editar paciente
└── Show.tsx               // Ficha do paciente + histórico
```

## Estrutura Backend (Laravel)

### Domain Layer

```php
// app/Domain/Appointments/

Models/
└── Appointment.php              // Eloquent Model

Repositories/
├── AppointmentRepositoryInterface.php
└── AppointmentRepository.php    // Implementação

Services/
├── AppointmentService.php       // Lógica de negócio
└── AppointmentScheduler.php     // Agendamento complexo

Events/
├── AppointmentScheduled.php
└── AppointmentCancelled.php

Actions/                         // Ações específicas
├── CreateAppointment.php
├── CancelAppointment.php
└── RescheduleAppointment.php
```

### HTTP Layer

```php
// app/Http/Controllers/

Appointments/
├── AppointmentController.php        // CRUD básico
└── AppointmentScheduleController.php // Lógica de agenda

// Form Requests
app/Http/Requests/Appointments/
├── StoreAppointmentRequest.php
└── UpdateAppointmentRequest.php

// Resources (Transformação de dados)
app/Http/Resources/Appointments/
├── AppointmentResource.php
└── AppointmentCollection.php
```

## Convenções de Nomenclatura

### Backend (PHP/Laravel)

- **Models**: PascalCase, singular (`Appointment`, `Patient`)
- **Controllers**: PascalCase, sufixo `Controller` (`AppointmentController`)
- **Services**: PascalCase, sufixo `Service` (`AppointmentService`)
- **Actions**: PascalCase, verbo + substantivo (`CreateAppointment`)
- **Migrations**: snake_case, descritivo (`create_appointments_table`)
- **Routes**: kebab-case (`/appointments/create`)

### Frontend (React/TypeScript)

- **Components**: PascalCase (`AppointmentForm`, `PatientCard`)
- **Hooks**: camelCase, prefixo `use` (`useAppointments`)
- **Types**: PascalCase (`Appointment`, `Patient`)
- **Utils**: camelCase (`formatDate`, `cn`)
- **Constants**: UPPER_SNAKE_CASE (`API_URL`, `DEFAULT_LOCALE`)

## Fluxo de Dados

```
┌──────────────┐
│ React Page   │ ← Recebe props do Inertia
└──────┬───────┘
       │ User Action
       ↓
┌──────────────┐
│ Inertia.post │ ← Faz requisição para rota Laravel
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ Controller   │ ← Valida com FormRequest
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ Service      │ ← Lógica de negócio
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ Repository   │ ← Acessa dados
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ Model        │ ← Eloquent ORM
└──────┬───────┘
       │
       ↓ Response
┌──────────────┐
│ Resource     │ ← Transforma dados
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ Inertia      │ ← Retorna para React
└──────────────┘
```

## Variáveis de Ambiente

```env
# App
APP_NAME=AgendaMedica
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost

# Database
DB_CONNECTION=pgsql
DB_HOST=postgres
DB_PORT=5432
DB_DATABASE=agenda_medica
DB_USERNAME=postgres
DB_PASSWORD=secret

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# API Externa
RNDS_API_URL=https://api.rnds.gov.br
RNDS_API_KEY=your-key-here

# Storage
FILESYSTEM_DISK=local
AWS_BUCKET=agenda-medica-storage

# WebRTC
WEBRTC_SERVER_URL=
```

## Próximos Passos

1. Configurar Docker Compose
2. Criar migrations iniciais
3. Instalar dependências frontend
4. Configurar Inertia + React
5. Implementar autenticação base
