import { Head, usePage, router } from '@inertiajs/react';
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

interface Role {
    id: number;
    name: string;
}

interface RoleOption {
    name: string;
    label: string;
}

interface Professional {
    id: number;
    name: string;
    email: string;
    active: boolean;
    roles: Role[];
    clinics: Clinic[];
}

export default function ProfessionalsIndex() {
    const { professionals, clinics, roleOptions, filters, flash } = usePage().props as any;

    const handleFilterChange = (name: string, value: string) => {
        const params = {
            ...filters,
            [name]: value || undefined,
        } as Record<string, string | number | undefined>;

        router.get(route('admin.professionals.index'), params, {
            preserveState: true,
            replace: true,
        });
    };

    const toggleStatus = (id: number) => {
        router.post(route('admin.professionals.toggle-status', id), undefined, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout
            title="Profissionais"
            subtitle="Lista de profissionais, vínculos com clínicas e status de ativação."
            rightSlot={
                <button
                    type="button"
                    onClick={() => router.get(route('admin.professionals.create'))}
                    className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                >
                    Novo profissional
                </button>
            }
        >
            <Head title="Profissionais" />

            {flash?.success && (
                <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-800">
                    {flash.success}
                </div>
            )}

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4 p-4 flex flex-col md:flex-row md:items-end md:space-x-4 space-y-3 md:space-y-0">
                <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Buscar</label>
                    <input
                        type="text"
                        defaultValue={filters.search || ''}
                        onBlur={(e) => handleFilterChange('search', e.target.value)}
                        placeholder="Nome ou e-mail"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div className="w-full md:w-56">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Clínica</label>
                    <select
                        defaultValue={filters.clinic_id || ''}
                        onChange={(e) => handleFilterChange('clinic_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="">Todas</option>
                        {clinics.map((clinic: Clinic) => (
                            <option key={clinic.id} value={clinic.id}>
                                {clinic.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="w-full md:w-40">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Perfil</label>
                    <select
                        defaultValue={filters.role || ''}
                        onChange={(e) => handleFilterChange('role', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="">Todos</option>
                        {roleOptions.map((role: RoleOption) => (
                            <option key={role.name} value={role.name}>
                                {role.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="w-full md:w-40">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                    <select
                        defaultValue={filters.status || ''}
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
                                E-mail
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Perfil
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Clínicas
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-4 py-3" />
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {professionals.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-6 text-center text-sm text-gray-500"
                                >
                                    Nenhum profissional encontrado.
                                </td>
                            </tr>
                        )}

                        {professionals.data.map((professional: Professional) => (
                            <tr key={professional.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-900">
                                    {professional.name}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {professional.email}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {professional.roles.length > 0
                                        ? professional.roles.map((r: Role) => r.name).join(', ')
                                        : '-'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {professional.clinics.length === 0 && <span>-</span>}
                                    {professional.clinics.length > 0 && (
                                        <div className="space-y-1">
                                            {professional.clinics.map((clinic: Clinic) => (
                                                <div key={clinic.id} className="flex items-center justify-between">
                                                    <span>{clinic.name}</span>
                                                    {clinic.pivot?.is_primary && (
                                                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                            Principal
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <span
                                        className={
                                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ' +
                                            (professional.active
                                                ? 'bg-green-50 text-green-700 border border-green-200'
                                                : 'bg-gray-50 text-gray-600 border border-gray-200')
                                        }
                                    >
                                        {professional.active ? 'Ativo' : 'Inativo'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right text-sm space-x-2">
                                    <button
                                        type="button"
                                        onClick={() => toggleStatus(professional.id)}
                                        className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-blue-300 hover:text-blue-700"
                                    >
                                        {professional.active ? 'Inativar' : 'Ativar'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => router.get(route('admin.professionals.edit', professional.id))}
                                        className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-blue-300"
                                    >
                                        Editar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
