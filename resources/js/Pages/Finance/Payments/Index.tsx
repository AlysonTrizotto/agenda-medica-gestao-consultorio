import { Head, usePage, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface SimpleEntity {
    id: number;
    name: string;
}

interface PaymentAppointmentPatient {
    id: number;
    name: string;
}

interface PaymentAppointment {
    id: number;
    scheduled_at: string | null;
    patient?: PaymentAppointmentPatient;
}

interface PaymentClinic {
    id: number;
    name: string;
}

interface Payment {
    id: number;
    amount: string;
    method: string;
    status: string;
    paid_at: string | null;
    created_at: string;
    appointment?: PaymentAppointment;
    clinic?: PaymentClinic;
}

interface PaymentsPageProps {
    payments: {
        data: Payment[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    clinics: SimpleEntity[];
    filters: {
        status?: string;
        clinic_id?: number | null;
        date_from?: string;
        date_to?: string;
    };
}

export default function PaymentsIndex() {
    const { payments, clinics, filters } = usePage().props as unknown as PaymentsPageProps;

    const handleFilterChange = (name: string, value: string) => {
        const params = {
            ...(filters || {}),
            [name]: value || undefined,
        } as Record<string, string | number | undefined>;

        router.get(route('payments.index'), params, {
            preserveState: true,
            replace: true,
        });
    };

    const totalAmount = payments.data.reduce((sum, p) => sum + Number(p.amount), 0);
    const paidCount = payments.data.filter((p) => p.status === 'pago').length;
    const pendingCount = payments.data.filter((p) => p.status === 'pendente').length;

    return (
        <AppLayout
            title="Pagamentos"
            subtitle="Registro financeiro das consultas."
        >
            <Head title="Pagamentos" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                    <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Total na página</p>
                    <p className="text-lg font-semibold text-gray-900">
                        R$ {totalAmount.toFixed(2)}
                    </p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                    <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Pagos</p>
                    <p className="text-lg font-semibold text-green-700">{paidCount}</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                    <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Pendentes</p>
                    <p className="text-lg font-semibold text-yellow-700">{pendingCount}</p>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4 p-4 flex flex-col md:flex-row md:items-end md:space-x-4 space-y-3 md:space-y-0 text-sm">
                <div className="w-full md:w-48">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                    <select
                        defaultValue={filters.status || ''}
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="">Todos</option>
                        <option value="pendente">Pendente</option>
                        <option value="pago">Pago</option>
                    </select>
                </div>

                <div className="w-full md:w-56">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Clínica</label>
                    <select
                        defaultValue={filters.clinic_id || ''}
                        onChange={(e) => handleFilterChange('clinic_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="">Todas</option>
                        {clinics.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="w-full md:w-40">
                    <label className="block text-xs font-medium text-gray-700 mb-1">De</label>
                    <input
                        type="date"
                        defaultValue={filters.date_from || ''}
                        onChange={(e) => handleFilterChange('date_from', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div className="w-full md:w-40">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Até</label>
                    <input
                        type="date"
                        defaultValue={filters.date_to || ''}
                        onChange={(e) => handleFilterChange('date_to', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Data pagamento
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Paciente
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Clínica
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Valor
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Método
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100 text-sm">
                        {payments.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-6 text-center text-sm text-gray-500"
                                >
                                    Nenhum pagamento encontrado.
                                </td>
                            </tr>
                        )}

                        {payments.data.map((payment) => (
                            <tr key={payment.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-900">
                                    {payment.paid_at
                                        ? new Date(payment.paid_at).toLocaleString('pt-BR')
                                        : '-'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {payment.appointment?.patient?.name || '-'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {payment.clinic?.name || '-'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                                    R$ {Number(payment.amount).toFixed(2)}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {payment.method}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <span
                                        className={
                                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ' +
                                            (payment.status === 'pago'
                                                ? 'bg-green-50 text-green-700 border border-green-200'
                                                : 'bg-yellow-50 text-yellow-700 border border-yellow-200')
                                        }
                                    >
                                        {payment.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
