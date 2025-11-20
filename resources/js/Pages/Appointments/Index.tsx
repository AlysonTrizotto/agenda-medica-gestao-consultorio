import { Head, usePage, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface SimpleEntity {
    id: number;
    name: string;
}

interface AppointmentPatient {
    id: number;
    name: string;
}

interface AppointmentDoctor {
    id: number;
    name: string;
}

interface AppointmentClinic {
    id: number;
    name: string;
}

interface Appointment {
    id: number;
    scheduled_at: string;
    duration: number;
    type: string;
    status: string;
    notes?: string;
    patient?: AppointmentPatient;
    doctor?: AppointmentDoctor;
    clinic?: AppointmentClinic;
}

interface AppointmentsPageProps {
    appointments: {
        data: Appointment[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    patients: SimpleEntity[];
    doctors: SimpleEntity[];
    clinics: SimpleEntity[];
    filters: {
        search?: string;
        patient_id?: number | null;
        doctor_id?: number | null;
        clinic_id?: number | null;
        status?: string;
        date?: string;
    };
    permissions: {
        can_manage: boolean;
        can_change_status: boolean;
        can_view_medical_record: boolean;
        can_start_teleconsultation: boolean;
    };
}

export default function AppointmentsIndex() {
    const { appointments, patients, doctors, clinics, filters, permissions } =
        usePage().props as unknown as AppointmentsPageProps;

    const handleFilterChange = (name: string, value: string) => {
        const params = {
            ...(filters || {}),
            [name]: value || undefined,
        } as Record<string, string | number | undefined>;

        router.get(route('appointments.index'), params, {
            preserveState: true,
            replace: true,
        });
    };

    const handleChangeStatus = (id: number, status: string) => {
        let cancellation_reason: string | undefined;

        if (status === 'cancelada') {
            cancellation_reason = window.prompt('Motivo do cancelamento (opcional):') ?? undefined;
        }

        router.post(
            route('appointments.change-status', id),
            {
                status,
                cancellation_reason,
            },
            {
                preserveScroll: true,
                preserveState: true,
            },
        );
    };

    return (
        <AppLayout
            title="Agendamentos"
            subtitle="Visão geral das consultas agendadas."
            rightSlot={
                permissions.can_manage && (
                    <button
                        type="button"
                        onClick={() => router.get(route('appointments.create'))}
                        className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                    >
                        Novo agendamento
                    </button>
                )
            }
        >
            <Head title="Agendamentos" />

            {/* Flash de sucesso */}
            {(usePage().props as any)?.flash?.success && (
                <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-800">
                    {(usePage().props as any).flash.success}
                </div>
            )}

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4 p-4 flex flex-col md:flex-row md:items-end md:space-x-4 space-y-3 md:space-y-0">
                <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Buscar</label>
                    <input
                        type="text"
                        defaultValue={filters.search || ''}
                        onBlur={(e) => handleFilterChange('search', e.target.value)}
                        placeholder="Paciente, médico ou observações"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div className="w-full md:w-56">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Paciente</label>
                    <select
                        defaultValue={filters.patient_id || ''}
                        onChange={(e) => handleFilterChange('patient_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="">Todos</option>
                        {patients.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="w-full md:w-56">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Médico</label>
                    <select
                        defaultValue={filters.doctor_id || ''}
                        onChange={(e) => handleFilterChange('doctor_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="">Todos</option>
                        {doctors.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.name}
                            </option>
                        ))}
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
                    <label className="block text-xs font-medium text-gray-700 mb-1">Data</label>
                    <input
                        type="date"
                        defaultValue={filters.date || ''}
                        onChange={(e) => handleFilterChange('date', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div className="w-full md:w-40">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                    <select
                        defaultValue={filters.status || ''}
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="">Todos</option>
                        <option value="agendada">Agendada</option>
                        <option value="confirmada">Confirmada</option>
                        <option value="realizada">Realizada</option>
                        <option value="cancelada">Cancelada</option>
                        <option value="falta">Falta</option>
                        <option value="em_andamento">Em andamento</option>
                    </select>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Data/Hora
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Paciente
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Médico
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Clínica
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Tipo
                            </th>
                            <th className="px-4 py-3" />
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {appointments.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-4 py-6 text-center text-sm text-gray-500"
                                >
                                    Nenhum agendamento encontrado.
                                </td>
                            </tr>
                        )}

                        {appointments.data.map((appointment) => (
                            <tr key={appointment.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-900">
                                    {new Date(appointment.scheduled_at).toLocaleString('pt-BR')}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {appointment.patient?.name || '-'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {appointment.doctor?.name || '-'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {appointment.clinic?.name || '-'}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <span
                                        className={
                                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ' +
                                            (appointment.status === 'agendada'
                                                ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                                : appointment.status === 'confirmada'
                                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                : appointment.status === 'realizada'
                                                ? 'bg-green-50 text-green-700 border border-green-200'
                                                : appointment.status === 'cancelada'
                                                ? 'bg-red-50 text-red-700 border border-red-200'
                                                : appointment.status === 'falta'
                                                ? 'bg-gray-100 text-gray-600 border border-gray-300'
                                                : 'bg-purple-50 text-purple-700 border border-purple-200')
                                        }
                                    >
                                        {appointment.status}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                    {appointment.type}
                                </td>
                                <td className="px-4 py-3 text-right text-sm space-y-1">
                                    {permissions.can_change_status && (
                                        <div className="flex flex-wrap justify-end gap-1">
                                            {appointment.status === 'agendada' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'confirmada')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-blue-300 hover:text-blue-700"
                                                    >
                                                        Confirmar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'cancelada')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-red-300 hover:text-red-700"
                                                    >
                                                        Cancelar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'falta')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-gray-300 hover:text-gray-700"
                                                    >
                                                        Falta
                                                    </button>
                                                </>
                                            )}

                                            {appointment.status === 'confirmada' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'realizada')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-green-300 hover:text-green-700"
                                                    >
                                                        Realizada
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'cancelada')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-red-300 hover:text-red-700"
                                                    >
                                                        Cancelar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'falta')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-gray-300 hover:text-gray-700"
                                                    >
                                                        Falta
                                                    </button>
                                                </>
                                            )}

                                            {appointment.status === 'em_andamento' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'realizada')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-green-300 hover:text-green-700"
                                                    >
                                                        Realizada
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'cancelada')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-red-300 hover:text-red-700"
                                                    >
                                                        Cancelar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleChangeStatus(appointment.id, 'falta')
                                                        }
                                                        className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-gray-300 hover:text-gray-700"
                                                    >
                                                        Falta
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex flex-wrap justify-end gap-1 mt-1">
                                        {permissions.can_start_teleconsultation &&
                                            appointment.type === 'teleconsulta' && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.post(
                                                            route(
                                                                'teleconsultations.start',
                                                                appointment.id,
                                                            ),
                                                            {},
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                    className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-indigo-300 hover:text-indigo-700"
                                                >
                                                    Teleconsulta
                                                </button>
                                            )}

                                        {permissions.can_view_medical_record &&
                                            appointment.status !== 'cancelada' &&
                                            appointment.status !== 'falta' && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.get(
                                                            route(
                                                                'appointments.medical-record.edit',
                                                                appointment.id,
                                                            ),
                                                        )
                                                    }
                                                    className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-purple-300 hover:text-purple-700"
                                                >
                                                    Prontuário
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.get(
                                                            route(
                                                                'appointments.prescriptions.index',
                                                                appointment.id,
                                                            ),
                                                        )
                                                    }
                                                    className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-emerald-300 hover:text-emerald-700"
                                                >
                                                    Receitas
                                                </button>
                                            </>
                                        )}

                                        {permissions.can_manage && (
                                            <>
                                                {(appointment.status === 'falta' ||
                                                    appointment.status === 'cancelada') && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.get(route('appointments.create'))
                                                        }
                                                        className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-orange-300 hover:text-orange-700"
                                                    >
                                                        Reagendar
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.get(
                                                            route(
                                                                'appointments.payments.create',
                                                                appointment.id,
                                                            ),
                                                        )
                                                    }
                                                    className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-amber-300 hover:text-amber-700"
                                                >
                                                    Registrar pagamento
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.get(route('appointments.edit', appointment.id))
                                                    }
                                                    className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-blue-300"
                                                >
                                                    Editar
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
