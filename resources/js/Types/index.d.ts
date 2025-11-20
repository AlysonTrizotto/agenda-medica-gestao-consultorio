export interface User {
    id: string;
    name: string;
    email: string;
    email_verified_at?: string;
    role: UserRole;
    crm?: string;
    clinic_id: string;
}

export type UserRole = 'admin' | 'medico' | 'recepcionista' | 'gestor' | 'financeiro';

export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = T & {
    auth: {
        user: User;
    };
    flash?: {
        success?: string;
        error?: string;
        warning?: string;
        info?: string;
    };
};

export interface Clinic {
    id: string;
    name: string;
    cnpj: string;
    phone: string;
    email: string;
    address: Address;
    logo_url?: string;
    active: boolean;
}

export interface Address {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zip_code: string;
}

export interface Patient {
    id: string;
    name: string;
    cpf: string;
    birth_date: string;
    gender: 'M' | 'F' | 'Outro';
    phone: string;
    email?: string;
    address: Address;
    sus_card?: string;
}

export interface Appointment {
    id: string;
    patient_id: string;
    doctor_id: string;
    clinic_id: string;
    scheduled_at: string;
    duration: number;
    type: AppointmentType;
    status: AppointmentStatus;
    notes?: string;
    patient?: Patient;
    doctor?: User;
}

export type AppointmentType = 'presencial' | 'teleconsulta' | 'retorno' | 'primeira_consulta';
export type AppointmentStatus = 'agendada' | 'confirmada' | 'realizada' | 'cancelada' | 'falta' | 'em_andamento';
