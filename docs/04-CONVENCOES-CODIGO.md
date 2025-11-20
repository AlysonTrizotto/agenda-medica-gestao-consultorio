# Convenções de Código - Agenda Médica

## 1. Padrões PHP/Laravel

### PSR-12 Extended
Seguimos o PSR-12 com extensões do Laravel.

### Nomenclatura
- **Classes**: PascalCase (`AppointmentController`, `PatientService`)
- **Métodos**: camelCase (`scheduleAppointment`, `findById`)
- **Variáveis**: camelCase (`$appointmentDate`, `$patientName`)
- **Constantes**: UPPER_SNAKE_CASE (`MAX_APPOINTMENTS_PER_DAY`)

### Type Hints Obrigatórios
```php
public function findById(string $id): ?Appointment
{
    return $this->repository->find($id);
}
```

### Dependency Injection
```php
public function __construct(
    private AppointmentService $appointmentService,
    private PatientRepository $patientRepository
) {}
```

### Eloquent Models
```php
protected $fillable = ['patient_id', 'doctor_id', 'scheduled_at'];
protected $casts = ['scheduled_at' => 'datetime'];

public function patient(): BelongsTo
{
    return $this->belongsTo(Patient::class);
}
```

---

## 2. Padrões TypeScript/React

### Nomenclatura
- **Componentes**: PascalCase (`AppointmentForm`)
- **Hooks**: camelCase com `use` (`useAppointments`)
- **Types/Interfaces**: PascalCase (`Appointment`, `Patient`)
- **Funções**: camelCase (`formatDate`, `validateCpf`)

### Componentes Funcionais
```typescript
interface AppointmentFormProps {
  patientId: string;
  onSubmit: (data: AppointmentData) => void;
  isLoading?: boolean;
}

export function AppointmentForm({ patientId, onSubmit, isLoading = false }: AppointmentFormProps) {
  // Component logic
}
```

### Custom Hooks
```typescript
export function useAppointments(date?: Date) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Hook logic
  
  return { appointments, isLoading };
}
```

### Types
```typescript
export interface Appointment {
  id: string;
  scheduledAt: string;
  status: AppointmentStatus;
}

export type AppointmentStatus = 'agendada' | 'confirmada' | 'realizada' | 'cancelada';
```

---

## 3. Padrões de Commit

Conventional Commits:
```
feat(appointments): adicionar agendamento recorrente
fix(patients): corrigir validação de CPF
docs(readme): atualizar instruções
refactor(services): simplificar AppointmentService
test(appointments): adicionar testes de cancelamento
```

---

## 4. Testes

### Nomenclatura
```php
public function test_pode_agendar_consulta()
public function test_nao_pode_agendar_no_passado()
```

### Estrutura AAA
```php
// Arrange
$patient = Patient::factory()->create();

// Act
$appointment = $this->appointmentService->schedule([...]);

// Assert
$this->assertDatabaseHas('appointments', [...]);
```

---

## 5. Documentação

### PHPDoc
```php
/**
 * Agenda uma nova consulta.
 *
 * @param array<string, mixed> $data
 * @return Appointment
 * @throws AppointmentConflictException
 */
```

### JSDoc (quando necessário)
```typescript
/**
 * Formata data para exibição.
 * @param date - Data a formatar
 * @param format - Formato 'short' ou 'long'
 * @returns String formatada
 */
```
