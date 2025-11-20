import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

export default function Dashboard() {
    return (
        <AppLayout
            title="Dashboard"
            subtitle="Visão geral do consultório"
            rightSlot={
                <div className="flex items-center space-x-4">
                    <div className="hidden md:flex items-center px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600 bg-gray-50">
                        Próxima consulta em
                        <span className="ml-2 font-semibold text-gray-900">—</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-semibold text-blue-700">
                            DR
                        </div>
                        <div className="text-xs text-right">
                            <p className="text-gray-900 font-medium">Usuário</p>
                            <p className="text-gray-500">Médico / Admin</p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Dashboard" />
                        {/* Action cards */}
                        <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs text-gray-500 mb-2">Novo agendamento</p>
                                <p className="text-sm font-medium text-blue-700">Agendar consulta</p>
                            </div>
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs text-gray-500 mb-2">Pacientes</p>
                                <p className="text-sm font-medium text-gray-800">Cadastrar paciente</p>
                            </div>
                            <Link
                                href={route('clinics.index')}
                                className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                            >
                                <p className="text-xs text-gray-500 mb-2">Clínicas</p>
                                <p className="text-sm font-medium text-gray-800">Gerenciar clínicas</p>
                            </Link>
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs text-gray-500 mb-2">Relatórios</p>
                                <p className="text-sm font-medium text-gray-800">Visão financeira</p>
                            </div>
                        </section>

                        {/* Metrics and summary */}
                        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                            {/* Métricas principais */}
                            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-white border border-gray-200 rounded-lg p-4">
                                    <p className="text-xs text-gray-500">Agendamentos hoje</p>
                                    <p className="mt-2 text-2xl font-semibold text-gray-900">0</p>
                                    <p className="mt-1 text-xs text-gray-500">Nenhuma consulta registrada para hoje</p>
                                </div>
                                <div className="bg-white border border-gray-200 rounded-lg p-4">
                                    <p className="text-xs text-gray-500">Agendamentos no mês</p>
                                    <p className="mt-2 text-2xl font-semibold text-gray-900">0</p>
                                    <p className="mt-1 text-xs text-gray-500">Total de consultas agendadas neste mês</p>
                                </div>
                                <div className="bg-white border border-gray-200 rounded-lg p-4">
                                    <p className="text-xs text-gray-500">Pacientes ativos</p>
                                    <p className="mt-2 text-2xl font-semibold text-gray-900">0</p>
                                    <p className="mt-1 text-xs text-gray-500">Pacientes cadastrados no sistema</p>
                                </div>
                            </div>

                            {/* Resumo de agendamentos */}
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs font-semibold text-gray-700 mb-3">Resumo de agendamentos</p>
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                                        <p className="text-gray-500">Hoje</p>
                                        <p className="mt-1 text-lg font-semibold text-gray-900">0</p>
                                    </div>
                                    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                                        <p className="text-gray-500">Esta semana</p>
                                        <p className="mt-1 text-lg font-semibold text-gray-900">0</p>
                                    </div>
                                    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                                        <p className="text-gray-500">Este mês</p>
                                        <p className="mt-1 text-lg font-semibold text-gray-900">0</p>
                                    </div>
                                    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                                        <p className="text-gray-500">Cancelados</p>
                                        <p className="mt-1 text-lg font-semibold text-gray-900">0</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Próximas consultas e calendário simplificado */}
                        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-xs font-semibold text-gray-700">Próximas consultas</p>
                                    <p className="text-xs text-gray-500">Sem dados por enquanto</p>
                                </div>
                                <div className="border border-dashed border-gray-200 rounded-lg py-10 flex items-center justify-center text-xs text-gray-400">
                                    Em breve: lista das próximas consultas do dia.
                                </div>
                            </div>

                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs font-semibold text-gray-700 mb-3">Calendário</p>
                                <div className="border border-dashed border-gray-200 rounded-lg py-10 flex items-center justify-center text-xs text-gray-400">
                                    Em breve: visão mensal de agendamentos.
                                </div>
                            </div>
                        </section>
        </AppLayout>
    );
}
