import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface Patient {
    id: number;
    name: string;
    cpf: string;
    birth_date: string;
    phone: string;
    email?: string;
    address_city?: string;
    address_state?: string;
    active: boolean;
}

interface PatientsPageProps {
    patients: {
        data: Patient[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters: {
        search?: string;
        status?: string;
    };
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

export default function PatientsIndex() {
    const { patients, filters } = usePage().props as unknown as PatientsPageProps;

    const handleFilterChange = (name: string, value: string) => {
        const params = {
            ...(filters || {}),
            [name]: value || undefined,
        } as Record<string, string | undefined>;

        router.get(route('patients.index'), params, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <AppLayout
            title="Pacientes"
            subtitle="Gestão dos pacientes cadastrados no sistema."
            rightSlot={
                <Link
                    href={route('patients.create')}
                    className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                >
                    Novo paciente
                </Link>
            }
        >
            <Head title="Pacientes" />

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4 p-4 flex flex-col md:flex-row md:items-end md:space-x-4 space-y-3 md:space-y-0">
                <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Buscar</label>
                    <input
                        type="text"
                        defaultValue={filters?.search || ''}
                        onBlur={(e) => handleFilterChange('search', e.target.value)}
                        placeholder="Nome, CPF, e-mail ou cidade"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div className="w-full md:w-40">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                    <select
                        defaultValue={filters?.status || ''}
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="">Todos</option>
                        <option value="active">Ativos</option>
                        <option value="inactive">Inativos</option>
                    </select>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Nome
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                CPF
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Nascimento
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Contato
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Cidade/UF
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-4 py-3" />
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {patients.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-4 py-6 text-center text-sm text-gray-500"
                                >
                                    Nenhum paciente encontrado.
                                </td>
                            </tr>
                        )}

                        {patients.data.map((patient) => (
                            <tr key={patient.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-900">
                                    {patient.name}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                                    {formatCPF(patient.cpf)}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {patient.birth_date}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    <div className="flex flex-col">
                                        <span>{patient.phone}</span>
                                        {patient.email && (
                                            <span className="text-xs text-gray-500">{patient.email}</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {patient.address_city && patient.address_state
                                        ? `${patient.address_city} / ${patient.address_state}`
                                        : '-'}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <span
                                        className={
                                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ' +
                                            (patient.active
                                                ? 'bg-green-50 text-green-700 border border-green-200'
                                                : 'bg-gray-50 text-gray-600 border border-gray-200')
                                        }
                                    >
                                        {patient.active ? 'Ativo' : 'Inativo'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right text-sm">
                                    <Link
                                        href={route('patients.edit', patient.id)}
                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        Editar
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
