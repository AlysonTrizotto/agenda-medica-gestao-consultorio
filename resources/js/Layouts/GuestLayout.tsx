import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function GuestLayout({ children }: PropsWithChildren) {
    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Painel Lateral Informativo */}
            <div className="hidden lg:flex lg:w-1/2 bg-white border-r border-gray-200 flex-col justify-between p-12">
                <div>
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <span className="text-xl font-semibold text-gray-900">Agenda Médica</span>
                    </Link>

                    {/* Informações do Sistema */}
                    <div className="mt-16 space-y-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-4">
                                Sistema de Gestão Médica
                            </h1>
                            <p className="text-lg text-gray-600 leading-relaxed">
                                Plataforma completa para gerenciamento de consultórios médicos, 
                                agendamentos e prontuários eletrônicos.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-start space-x-3">
                                <svg className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <div>
                                    <p className="font-medium text-gray-900">Agendamento Inteligente</p>
                                    <p className="text-sm text-gray-600">Gestão completa de consultas e lembretes automáticos</p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3">
                                <svg className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <div>
                                    <p className="font-medium text-gray-900">Prontuário Eletrônico</p>
                                    <p className="text-sm text-gray-600">Histórico médico digital seguro e compartilhado</p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3">
                                <svg className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <div>
                                    <p className="font-medium text-gray-900">Conformidade LGPD</p>
                                    <p className="text-sm text-gray-600">Segurança e privacidade de dados garantidas</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-sm text-gray-500">
                    © 2023 Agenda Médica. Todos os direitos reservados.
                </div>
            </div>

            {/* Área de Autenticação */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    {/* Logo Mobile */}
                    <div className="lg:hidden mb-8">
                        <Link href="/" className="flex items-center justify-center space-x-3">
                            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <span className="text-xl font-semibold text-gray-900">Agenda Médica</span>
                        </Link>
                    </div>

                    {children}
                </div>
            </div>
        </div>
    );
}
