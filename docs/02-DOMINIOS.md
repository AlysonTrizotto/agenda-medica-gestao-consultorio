# Domínios do Sistema - Agenda Médica

## Visão Geral dos Domínios

O sistema está organizado em **7 domínios principais**, seguindo princípios de Domain-Driven Design (DDD).

---

## 1. Domínio: Autenticação e Usuários

### Entidades
- **User**: Usuário do sistema
- **Role**: Papel/Função (Admin, Médico, Recepcionista, etc.)
- **Permission**: Permissões granulares

### Casos de Uso
- Login/Logout
- Registro de usuário
- Recuperação de senha
- Autenticação de dois fatores (2FA)
- Gestão de perfis de acesso

### Regras de Negócio
- Médicos devem ter CRM/CRO válido
- Apenas gestores podem criar/editar usuários
- Senhas devem seguir política de complexidade
- Sessões expiram após inatividade

### Entidades Relacionadas
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: Role;
  clinic_id: string;
  crm?: string; // Apenas para médicos
  active: boolean;
  email_verified_at: Date;
  two_factor_enabled: boolean;
}

enum Role {
  ADMIN = 'admin',
  MEDICO = 'medico',
  RECEPCIONISTA = 'recepcionista',
  GESTOR = 'gestor',
  FINANCEIRO = 'financeiro'
}
```

---

## 2. Domínio: Clínicas

### Entidades
- **Clinic**: Clínica/Consultório
- **ClinicSettings**: Configurações específicas
- **Specialty**: Especialidades médicas

### Casos de Uso
- Cadastro de clínica
- Configuração de horários de funcionamento
- Gestão de especialidades oferecidas
- Configuração de templates de documentos
- Multi-tenant (compartilhamento entre clínicas)

### Regras de Negócio
- CNPJ obrigatório e único
- Pelo menos um gestor ativo por clínica
- Especialidades devem estar no padrão CBO/CID

### Entidades Relacionadas
```typescript
interface Clinic {
  id: string;
  name: string;
  cnpj: string;
  address: Address;
  phone: string;
  email: string;
  logo_url?: string;
  active: boolean;
  settings: ClinicSettings;
  specialties: Specialty[];
}

interface ClinicSettings {
  appointment_duration: number; // minutos
  allow_patient_cancel: boolean;
  cancel_hours_before: number;
  working_hours: WorkingHours[];
  timezone: string;
}
```

---

## 3. Domínio: Pacientes

### Entidades
- **Patient**: Paciente
- **MedicalHistory**: Histórico médico
- **PrivacyConsent**: Consentimento de compartilhamento
- **EmergencyContact**: Contato de emergência

### Casos de Uso
- Cadastro de paciente
- Visualização de histórico médico
- Consentimento para compartilhamento de dados
- Integração com API RNDS (histórico SUS)
- Busca de pacientes por múltiplos critérios

### Regras de Negócio
- CPF obrigatório e validado
- Histórico médico só visível para médicos com CRM
- Compartilhamento requer consentimento explícito
- Dados de menores requerem responsável

### Entidades Relacionadas
```typescript
interface Patient {
  id: string;
  name: string;
  cpf: string;
  birth_date: Date;
  gender: Gender;
  phone: string;
  email?: string;
  address: Address;
  sus_card?: string;
  emergency_contact: EmergencyContact;
  privacy_consent: PrivacyConsent;
  medical_history: MedicalHistory[];
  allergies: string[];
  chronic_conditions: string[];
}

interface MedicalHistory {
  id: string;
  patient_id: string;
  doctor_id: string;
  clinic_id: string;
  date: Date;
  chief_complaint: string;
  diagnosis: string;
  treatment: string;
  prescriptions: Prescription[];
  exams: Exam[];
  shared_with_clinics: string[]; // IDs das clínicas
}

interface PrivacyConsent {
  shares_history: boolean;
  shares_with_all_clinics: boolean;
  allowed_clinic_ids: string[];
  consent_date: Date;
  consent_ip: string;
}
```

---

## 4. Domínio: Agendamento

### Entidades
- **Appointment**: Consulta agendada
- **AppointmentSlot**: Slot de horário disponível
- **RecurringSchedule**: Agenda recorrente do médico

### Casos de Uso
- Agendar consulta
- Cancelar consulta
- Reagendar consulta
- Confirmar presença
- Visualizar agenda do médico
- Gestão de horários disponíveis
- Bloqueio de horários

### Regras de Negócio
- Não permitir agendamentos no passado
- Médico não pode ter consultas simultâneas
- Intervalo mínimo entre consultas (configurável)
- Cancelamento requer antecedência mínima
- Status: agendada → confirmada → realizada/cancelada/falta

### Entidades Relacionadas
```typescript
interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  clinic_id: string;
  scheduled_at: Date;
  duration: number; // minutos
  type: AppointmentType;
  status: AppointmentStatus;
  notes?: string;
  cancellation_reason?: string;
  created_by: string; // user_id
}

enum AppointmentType {
  PRESENCIAL = 'presencial',
  TELECONSULTA = 'teleconsulta',
  RETORNO = 'retorno',
  PRIMEIRA_CONSULTA = 'primeira_consulta'
}

enum AppointmentStatus {
  AGENDADA = 'agendada',
  CONFIRMADA = 'confirmada',
  REALIZADA = 'realizada',
  CANCELADA = 'cancelada',
  FALTA = 'falta',
  EM_ANDAMENTO = 'em_andamento'
}

interface RecurringSchedule {
  id: string;
  doctor_id: string;
  clinic_id: string;
  day_of_week: number; // 0-6
  start_time: string; // HH:mm
  end_time: string; // HH:mm
  slot_duration: number; // minutos
  active: boolean;
}
```

---

## 5. Domínio: Teleconsulta

### Entidades
- **TeleconsultationSession**: Sessão de videochamada
- **Recording**: Gravação da consulta
- **TeleconsultationLog**: Logs de qualidade/conexão

### Casos de Uso
- Iniciar teleconsulta
- Entrar em sala de espera
- Gravar consulta
- Armazenar gravação
- Controle de qualidade de vídeo

### Regras de Negócio
- Apenas consultas agendadas podem virar teleconsulta
- Gravação requer consentimento de ambas as partes
- Gravações armazenadas por tempo legal (mínimo 5 anos)
- Acesso à gravação apenas médico e paciente

### Entidades Relacionadas
```typescript
interface TeleconsultationSession {
  id: string;
  appointment_id: string;
  room_id: string;
  started_at: Date;
  ended_at?: Date;
  duration?: number; // segundos
  recording_enabled: boolean;
  recording_consent: {
    patient: boolean;
    doctor: boolean;
  };
  connection_quality: ConnectionQuality[];
}

interface Recording {
  id: string;
  session_id: string;
  storage_path: string;
  duration: number;
  file_size: number;
  format: string;
  encrypted: boolean;
  retention_until: Date;
}
```

---

## 6. Domínio: Documentos Médicos

### Entidades
- **Prescription**: Receituário médico
- **MedicalReport**: Laudo médico
- **ExamRequest**: Guia de exame
- **MedicalCertificate**: Atestado médico
- **DigitalSignature**: Assinatura digital

### Casos de Uso
- Emitir receituário
- Emitir laudo
- Emitir guia de exame
- Emitir atestado
- Assinar digitalmente
- Enviar documento por email/WhatsApp
- Reimprimir documento

### Regras de Negócio
- Apenas médicos podem emitir documentos
- Documentos devem ter assinatura digital
- Receitas controladas requerem validações extras
- Documentos são imutáveis após assinatura
- Histórico de versões mantido

### Entidades Relacionadas
```typescript
interface Prescription {
  id: string;
  appointment_id: string;
  patient_id: string;
  doctor_id: string;
  clinic_id: string;
  issue_date: Date;
  medications: Medication[];
  notes?: string;
  digital_signature: DigitalSignature;
  type: PrescriptionType;
}

enum PrescriptionType {
  COMUM = 'comum',
  CONTROLADA = 'controlada',
  ANTIMICROBIANO = 'antimicrobiano'
}

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface DigitalSignature {
  signed_at: Date;
  signature_hash: string;
  certificate_serial: string;
  valid: boolean;
}
```

---

## 7. Domínio: Financeiro

### Entidades
- **Payment**: Pagamento
- **Invoice**: Fatura
- **FinancialReport**: Relatório financeiro

### Casos de Uso
- Registrar pagamento de consulta
- Gerar relatório de faturamento
- Relatório de consultas realizadas/canceladas
- Controle de inadimplência
- Exportar dados financeiros

### Regras de Negócio
- Pagamento vinculado à consulta
- Múltiplas formas de pagamento por consulta
- Cancelamento de consulta pode gerar reembolso
- Relatórios com filtros por período, médico, etc.

### Entidades Relacionadas
```typescript
interface Payment {
  id: string;
  appointment_id: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_date: Date;
  status: PaymentStatus;
  notes?: string;
}

enum PaymentMethod {
  DINHEIRO = 'dinheiro',
  CARTAO_CREDITO = 'cartao_credito',
  CARTAO_DEBITO = 'cartao_debito',
  PIX = 'pix',
  CONVENIO = 'convenio'
}

enum PaymentStatus {
  PENDENTE = 'pendente',
  PAGO = 'pago',
  CANCELADO = 'cancelado',
  REEMBOLSADO = 'reembolsado'
}
```

---

## Matriz de Dependências entre Domínios

```
┌──────────────┬────────────────────────────────────────┐
│   Domínio    │          Depende de                    │
├──────────────┼────────────────────────────────────────┤
│ Autenticação │ Clínicas                               │
│ Clínicas     │ (independente)                         │
│ Pacientes    │ Clínicas                               │
│ Agendamento  │ Pacientes, Médicos (Users), Clínicas   │
│ Teleconsulta │ Agendamento                            │
│ Documentos   │ Agendamento, Pacientes                 │
│ Financeiro   │ Agendamento, Clínicas                  │
└──────────────┴────────────────────────────────────────┘
```

## Eventos de Domínio

### Agendamento
- `AppointmentScheduled`
- `AppointmentCancelled`
- `AppointmentCompleted`
- `AppointmentNoShow`

### Pacientes
- `PatientRegistered`
- `ConsentUpdated`
- `MedicalHistoryAdded`

### Teleconsulta
- `TeleconsultationStarted`
- `TeleconsultationEnded`
- `RecordingSaved`

### Documentos
- `PrescriptionIssued`
- `DocumentSigned`

Esses eventos podem disparar notificações, logs de auditoria, ou integrações assíncronas.
