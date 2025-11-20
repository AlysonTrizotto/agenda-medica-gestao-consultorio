import { Head, Link } from '@inertiajs/react';

export default function Welcome() {
    return (
        <>
            <Head title="Agenda Médica - Sistema de Gestão Médica" />
            
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <header className="bg-white border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <h1 className="text-xl font-semibold text-gray-900">Agenda Médica</h1>
                            </div>
                            <nav className="flex items-center space-x-3">
                                <Link 
                                    href="/about" 
                                    className="text-sm text-gray-600 hover:text-gray-900 transition font-medium"
                                >
                                    Sobre o Sistema
                                </Link>
                                <Link
                                    href="/login"
                                    className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
                                >
                                    Acessar Sistema
                                </Link>
                            </nav>
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
                                Sistema de Gestão para<br />
                                Consultórios Médicos
                            </h2>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                                Plataforma completa para gerenciamento de agendamentos, prontuários eletrônicos
                                e histórico médico compartilhado entre clínicas.
                            </p>
                        </div>

                        <div className="flex justify-center space-x-4 mb-20">
                            <Link
                                href="/login"
                                className="px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
                            >
                                Acessar Sistema
                            </Link>
                            <Link 
                                href="/register"
                                className="px-6 py-3 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                            >
                                Criar Conta
                            </Link>
                        </div>
                    </div>

                    {/* Features Grid */}
                    <div className="grid md:grid-cols-3 gap-6 mb-16">
                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Agendamento
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Gestão completa de consultas com confirmações automáticas e lembretes via SMS e e-mail.
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Prontuário Eletrônico
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Histórico médico digital compartilhado entre clínicas com consentimento do paciente.
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Teleconsulta
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Atendimentos remotos com videochamada, prescrições digitais e assinatura eletrônica.
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Gestão Financeira
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Controle de receitas, despesas e relatórios gerenciais para análise completa.
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Integração RNDS
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Conexão com a Rede Nacional de Dados em Saúde para acesso ao histórico do SUS.
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Segurança e LGPD
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Conformidade total com LGPD, criptografia de dados e controle de acesso rigoroso.
                            </p>
                        </div>
                    </div>

                    {/* CTA Section */}
                    <div className="bg-blue-600 rounded-lg p-12 text-center text-white">
                        <h3 className="text-2xl font-bold mb-3">
                            Comece a usar hoje mesmo
                        </h3>
                        <p className="text-base opacity-90 mb-6 max-w-2xl mx-auto">
                            Crie sua conta e tenha acesso completo à plataforma de gestão médica.
                        </p>
                        <Link
                            href="/register"
                            className="inline-block px-6 py-3 text-base font-medium text-blue-600 bg-white rounded-lg hover:bg-gray-100 transition"
                        >
                            Criar Conta Gratuita
                        </Link>
                    </div>
                </main>

                {/* Footer */}
                <footer className="border-t border-gray-200 bg-white mt-20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                        <div className="text-center">
                            <p className="text-sm text-gray-500">
                                © 2023 Agenda Médica. Sistema de Gestão de Consultórios Médicos.
                            </p>
                            <p className="text-sm text-gray-400 mt-2">
                                Desenvolvido como projeto acadêmico - São José dos Pinhais, PR
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
