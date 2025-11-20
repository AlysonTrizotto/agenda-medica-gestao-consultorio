import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface Clinic {
    id: number;
    name: string;
    cnpj: string;
    email?: string;
    phone?: string;
    address_city?: string;
    address_state?: string;
    active: boolean;
}

interface ClinicsPageProps {
    clinics: {
        data: Clinic[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters: {
        search?: string;
        status?: string;
    };
}

export default function ClinicsIndex() {
    const { clinics, filters } = usePage().props as unknown as ClinicsPageProps;

    const handleFilterChange = (name: string, value: string) => {
        const params = {
            ...(filters || {}),
            [name]: value || undefined,
        } as Record<string, string | undefined>;

        router.get(route('clinics.index'), params, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <AppLayout
            title="Clínicas"
            subtitle="Gestão das clínicas e consultórios vinculados ao sistema."
            rightSlot={
                <Link
                    href={route('clinics.create')}
                    className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
                >
                    Nova clínica
                </Link>
            }
        >
            <Head title="Clínicas" />

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4 p-4 flex flex-col md:flex-row md:items-end md:space-x-4 space-y-3 md:space-y-0">
                <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Buscar</label>
                    <input
                        type="text"
                        defaultValue={filters?.search || ''}
                        onBlur={(e) => handleFilterChange('search', e.target.value)}
                        placeholder="Nome, CNPJ, e-mail ou cidade"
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
                        <option value="active">Ativas</option>
                        <option value="inactive">Inativas</option>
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
                                CNPJ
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
                        {clinics.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-6 text-center text-sm text-gray-500"
                                >
                                    Nenhuma clínica cadastrada.
                                </td>
                            </tr>
                        )}
                        {clinics.data.map((clinic: Clinic) => (
                            <tr key={clinic.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-900">
                                    {clinic.name}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                                    {clinic.cnpj}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    <div className="flex flex-col">
                                        {clinic.email && <span>{clinic.email}</span>}
                                        {clinic.phone && (
                                            <span className="text-xs text-gray-500">{clinic.phone}</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {clinic.address_city && clinic.address_state
                                        ? `${clinic.address_city} / ${clinic.address_state}`
                                        : '-'}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <span
                                        className={
                                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ' +
                                            (clinic.active
                                                ? 'bg-green-50 text-green-700 border border-green-200'
                                                : 'bg-gray-50 text-gray-600 border border-gray-200')
                                        }
                                    >
                                        {clinic.active ? 'Ativa' : 'Inativa'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right text-sm">
                                    <Link
                                        href={route('clinics.edit', clinic.id)}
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
