import { FormEventHandler } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface PersonSummary {
    id: number;
    name: string;
}

interface ClinicSummary {
    id: number;
    name: string;
}

interface AppointmentSummary {
    id: number;
    scheduled_at: string;
    patient: PersonSummary;
    clinic: ClinicSummary;
}

interface ExistingPayment {
    id: number;
    amount: string;
    method: string;
    status: string;
}

interface PaymentCreatePageProps {
    appointment: AppointmentSummary;
    existingPayment: ExistingPayment | null;
}

export default function PaymentCreate() {
    const { appointment, existingPayment } = usePage().props as unknown as PaymentCreatePageProps;

    const { data, setData, post, processing, errors } = useForm({
        amount: existingPayment?.amount ?? '',
        method: existingPayment?.method ?? 'dinheiro',
        notes: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('appointments.payments.store', appointment.id));
    };

    const scheduledAt = new Date(appointment.scheduled_at);

    return (
        <AppLayout
            title="Registrar pagamento"
            subtitle="Registro de pagamento da consulta."
            rightSlot={
                <Link
                    href={route('appointments.index')}
                    className="text-xs font-medium text-gray-600 hover:text-gray-900"
                >
                    Voltar para agendamentos
                </Link>
            }
        >
            <Head title="Registrar pagamento" />

            <div className="max-w-xl space-y-4">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 text-sm space-y-2">
                    <div className="flex justify-between">
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Paciente</p>
                            <p className="text-sm text-gray-900 font-medium">{appointment.patient.name}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Clínica</p>
                            <p className="text-sm text-gray-900 font-medium">{appointment.clinic.name}</p>
                        </div>
                    </div>
                    <p className="text-xs text-gray-600">
                        Consulta em{' '}
                        <span className="font-medium">
                            {scheduledAt.toLocaleString('pt-BR')}
                        </span>
                    </p>
                    {existingPayment && (
                        <p className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2">
                            Já existe um pagamento registrado para esta consulta. Ao salvar, o valor e os dados
                            serão atualizados.
                        </p>
                    )}
                </div>

                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Valor</label>
                            <div className="flex items-center">
                                <span className="text-sm text-gray-500 mr-2">R$</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.amount ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                />
                            </div>
                            {errors.amount && (
                                <p className="mt-1 text-xs text-red-600">{errors.amount}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Método de pagamento</label>
                            <select
                                value={data.method}
                                onChange={(e) => setData('method', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errors.method ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                required
                            >
                                <option value="dinheiro">Dinheiro</option>
                                <option value="cartao_credito">Cartão de crédito</option>
                                <option value="cartao_debito">Cartão de débito</option>
                                <option value="pix">Pix</option>
                                <option value="convenio">Convênio</option>
                            </select>
                            {errors.method && (
                                <p className="mt-1 text-xs text-red-600">{errors.method}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
                            <textarea
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errors.notes ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                rows={3}
                            />
                            {errors.notes && (
                                <p className="mt-1 text-xs text-red-600">{errors.notes}</p>
                            )}
                        </div>

                        <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                            <p className="text-xs text-gray-500">
                                Apenas administradores e recepcionistas podem registrar pagamentos.
                            </p>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Salvando...' : 'Salvar pagamento'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
