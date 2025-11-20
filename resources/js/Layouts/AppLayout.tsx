import { Link } from '@inertiajs/react';
import type { PropsWithChildren, ReactNode } from 'react';

interface AppLayoutProps extends PropsWithChildren {
    title: string;
    subtitle?: string;
    rightSlot?: ReactNode;
}

export default function AppLayout({ title, subtitle, rightSlot, children }: AppLayoutProps) {
    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                <div className="h-16 px-6 flex items-center border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 bg-blue-600 rounded flex items-center justify-center">
                            <span className="text-white text-sm font-semibold">AM</span>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-900">Agenda Médica</p>
                            <p className="text-xs text-gray-500">Gestão de consultórios</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1 text-sm">
                    <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                        Visão geral
                    </p>
                    <Link
                        href={route('dashboard')}
                        className="w-full flex items-center px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        <span className="mr-2 h-2 w-2 rounded-full bg-blue-600" />
                        Dashboard
                    </Link>

                    <p className="px-3 mt-4 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                        Administrativo
                    </p>
                    <div className="space-y-1">
                        <Link
                            href={route('clinics.index')}
                            className="block px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                            Clínicas
                        </Link>
                        <Link
                            href={route('admin.professionals.index')}
                            className="block px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                            Profissionais
                        </Link>
                        <Link
                            href={route('patients.index')}
                            className="block px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                            Pacientes
                        </Link>
                        <Link
                            href={route('appointments.index')}
                            className="block px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                            Agendamentos
                        </Link>
                        <Link
                            href={route('payments.index')}
                            className="block px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                            Financeiro
                        </Link>
                    </div>
                </nav>

                <div className="border-t border-gray-200 p-4 text-xs text-gray-500">
                    São José dos Pinhais · Projeto acadêmico
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 flex flex-col">
                {/* Top bar */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
                    <div>
                        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
                        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
                    </div>
                    {rightSlot && <div className="flex items-center space-x-4">{rightSlot}</div>}
                </header>

                <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
            </main>
        </div>
    );
}
