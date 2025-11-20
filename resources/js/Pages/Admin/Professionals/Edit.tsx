import { FormEventHandler } from 'react';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface ClinicPivot {
    role?: string;
    is_primary?: boolean;
}

interface Clinic {
    id: number;
    name: string;
    pivot?: ClinicPivot;
}

interface RoleOption {
    name: string;
    label: string;
}

interface Professional {
    id: number;
    name: string;
    email: string;
    cpf?: string;
    phone?: string;
    crm?: string;
    active: boolean;
    clinics: Clinic[];
    roles: { name: string }[];
}

interface EditProfessionalPageProps {
    professional: Professional;
    clinics: Clinic[];
    roles: RoleOption[];
}

const onlyDigits = (value: string): string => value.replace(/\D/g, '');

const formatCPF = (value: string): string => {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) {
        return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    }
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
};

const formatPhone = (value: string): string => {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length === 0) return '';
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
};

const formatCRM = (value: string): string => value.toUpperCase();

export default function ProfessionalsEdit() {
    const { professional, clinics, roles } = usePage().props as unknown as EditProfessionalPageProps;

    const primaryClinicId = professional.clinics[0]?.id?.toString() ?? '';
    const currentRole = professional.roles[0]?.name ?? 'medico';

    const { data, setData, put, processing, errors } = useForm({
        name: professional.name,
        email: professional.email,
        cpf: professional.cpf ?? '',
        phone: professional.phone ?? '',
        crm: professional.crm ?? '',
        role: currentRole,
        clinic_id: primaryClinicId,
        active: professional.active,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('admin.professionals.update', professional.id));
    };

    return (
        <AppLayout
            title="Editar profissional"
            subtitle="Atualização dos dados do profissional e vínculo com clínica."
            rightSlot={
                <button
                    type="button"
                    onClick={() => router.get(route('admin.professionals.index'))}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                    Voltar para lista
                </button>
            }
        >
            <Head title="Editar profissional" />

            <div className="max-w-3xl">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nome completo</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                />
                                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                                <input
                                    type="text"
                                    value={formatCPF(data.cpf)}
                                    onChange={(e) =>
                                        setData('cpf', e.target.value.replace(/\D/g, '').slice(0, 11))
                                    }
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.cpf ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    placeholder="Somente números"
                                />
                                {errors.cpf && <p className="mt-1 text-xs text-red-600">{errors.cpf}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                                <input
                                    type="text"
                                    value={formatPhone(data.phone)}
                                    onChange={(e) =>
                                        setData('phone', e.target.value.replace(/\D/g, '').slice(0, 11))
                                    }
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    placeholder="Somente números"
                                />
                                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">CRM</label>
                                <input
                                    type="text"
                                    value={formatCRM(data.crm)}
                                    onChange={(e) => setData('crm', e.target.value.toUpperCase())}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.crm ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                />
                                {errors.crm && <p className="mt-1 text-xs text-red-600">{errors.crm}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Perfil</label>
                                <select
                                    value={data.role}
                                    onChange={(e) => setData('role', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.role ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                >
                                    {roles.map((role) => (
                                        <option key={role.name} value={role.name}>
                                            {role.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Clínica principal</label>
                                <select
                                    value={data.clinic_id}
                                    onChange={(e) => setData('clinic_id', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.clinic_id ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                >
                                    <option value="">Nenhuma</option>
                                    {clinics.map((clinic) => (
                                        <option key={clinic.id} value={clinic.id}>
                                            {clinic.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.clinic_id && <p className="mt-1 text-xs text-red-600">{errors.clinic_id}</p>}
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <input
                                    id="active"
                                    type="checkbox"
                                    checked={data.active}
                                    onChange={(e) => setData('active', e.target.checked)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label htmlFor="active" className="text-sm text-gray-700">
                                    Profissional ativo
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Salvando...' : 'Salvar alterações'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
