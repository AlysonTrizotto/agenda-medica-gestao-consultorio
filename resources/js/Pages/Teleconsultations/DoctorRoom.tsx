import { useEffect, useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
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
    doctor: PersonSummary;
    clinic: ClinicSummary;
}

interface SessionSummary {
    room_id: string;
    status: string;
    patient_join_url: string;
}

interface DoctorRoomPageProps {
    appointment: AppointmentSummary;
    session: SessionSummary;
}

// Função para corrigir SDP e compatibilidade entre navegadores
function sanitizeSDP(sdp: string): string {
    console.log('🔧 Sanitizando SDP para compatibilidade mobile...');
    const lines = sdp.split('\n');
    
    // Passo 1: Coletar payload types de codecs problemáticos para remover
    const problematicPayloadTypes = new Set<string>();
    lines.forEach(line => {
        const trimmed = line.trim();
        // Identifica codecs ulpfec, red, rtx, AV1
        if (trimmed.includes('ulpfec') || trimmed.includes(' red/') || trimmed.includes('rtx/') || trimmed.includes('AV1/')) {
            const match = trimmed.match(/a=rtpmap:(\d+)/);
            if (match) {
                problematicPayloadTypes.add(match[1]);
                console.log(`🗑️ Marcando payload type ${match[1]} para remoção (codec incompatível)`);
            }
        }
        // Identifica linhas a=fmtp com sintaxe inválida ou parâmetros não suportados
        if (trimmed.startsWith('a=fmtp:') && (
            trimmed.includes('tx-mode=') || 
            trimmed.includes('tier-flag=') ||
            trimmed.includes('level-asymmetry-allowed=') ||
            trimmed.includes('profile-id=') ||  // VP9, VP8 profile-id causam problemas
            (trimmed.includes('profile-level-id=') && !trimmed.includes('profile-level-id=42'))  // Remove H.264 avançados, mantém baseline
        )) {
            const match = trimmed.match(/a=fmtp:(\d+)/);
            if (match) {
                problematicPayloadTypes.add(match[1]);
                console.log(`🗑️ Marcando payload type ${match[1]} para remoção (fmtp inválido)`);
            }
        }
    });
    
    // Passo 2: Filtrar linhas problemáticas
    const filteredLines = lines.filter(line => {
        const trimmed = line.trim();
        
        // Remove linhas a=ssrc:* (cname, msid, mslabel, label)
        if (trimmed.startsWith('a=ssrc:')) {
            return false;
        }
        
        // Remove linhas a=ssrc-group:* (FID, etc)
        if (trimmed.startsWith('a=ssrc-group:')) {
            return false;
        }
        
        // Remove linhas a=rtpmap com codecs problemáticos
        if (trimmed.startsWith('a=rtpmap:')) {
            for (const pt of problematicPayloadTypes) {
                if (trimmed.startsWith(`a=rtpmap:${pt} `)) {
                    return false;
                }
            }
        }
        
        // Remove linhas a=fmtp relacionadas aos codecs problemáticos
        if (trimmed.startsWith('a=fmtp:')) {
            for (const pt of problematicPayloadTypes) {
                if (trimmed.startsWith(`a=fmtp:${pt} `)) {
                    return false;
                }
            }
        }
        
        // Remove todas as linhas a=rtcp-fb (feedback RTCP), que não são essenciais e podem causar incompatibilidade
        if (trimmed.startsWith('a=rtcp-fb:')) {
            return false;
        }
        
        return true;
    });
    
    // Passo 3: Limpar payload types órfãos da linha m= (media descriptor)
    const cleanedLines = filteredLines.map(line => {
        const trimmed = line.trim();
        // Processa linhas m=video ou m=audio
        if (trimmed.startsWith('m=video ') || trimmed.startsWith('m=audio ')) {
            const parts = trimmed.split(' ');
            // Formato: m=video 9 UDP/TLS/RTP/SAVPF 96 97 98 125...
            // Índices: 0=m=video, 1=porta, 2=protocolo, 3+=payload types
            if (parts.length > 3) {
                const header = parts.slice(0, 3); // m=video 9 UDP/TLS/RTP/SAVPF
                const payloadTypes = parts.slice(3); // 96 97 98 125...
                // Remove payload types marcados para exclusão
                const cleanedPayloadTypes = payloadTypes.filter(pt => !problematicPayloadTypes.has(pt));
                return [...header, ...cleanedPayloadTypes].join(' ');
            }
        }
        return line;
    });
    
    console.log('SDP sanitizado com sucesso!');
    return cleanedLines.join('\n');
}

export default function DoctorRoom() {
    const { appointment, session } = usePage().props as unknown as DoctorRoomPageProps;

    const localVideoRef = useRef<HTMLVideoElement | null>(null);
    const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const lastSignalIdRef = useRef<number | null>(null);
    const pollingRef = useRef<number | null>(null);

    const [audioEnabled, setAudioEnabled] = useState(true);
    const [videoEnabled, setVideoEnabled] = useState(true);
    const [connectionState, setConnectionState] = useState<string>('new');
    const [mediaError, setMediaError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const scheduledAt = new Date(appointment.scheduled_at);

    useEffect(() => {
        console.log('🩺 DoctorRoom montado! Room ID:', session.room_id, 'Status:', session.status);
        
        if (session.status === 'encerrada') {
            console.log('⚠️ Sessão já encerrada, não iniciando WebRTC');
            return undefined;
        }

        const getCsrfToken = () =>
            ((document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null)?.content ?? '');

        const sendSignal = async (type: 'offer' | 'answer' | 'candidate', payload: any) => {
            console.log('Médico: Enviando sinal:', type);
            try {
                const response = await fetch(route('teleconsultations.signals.store', session.room_id), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                        Accept: 'application/json',
                    },
                    body: JSON.stringify({
                        role: 'doctor',
                        type,
                        payload,
                    }),
                });
                console.log('Médico: Sinal enviado com sucesso:', type, 'Status:', response.status);
                
                if (!response.ok) {
                    const text = await response.text();
                    console.error('Erro ao enviar sinal:', response.status, text);
                }
            } catch (error) {
                console.error('Erro na requisição de sinal:', error);
            }
        };

        const fetchSignals = async () => {
            try {
                const params = new URLSearchParams({ role: 'doctor' });
                if (lastSignalIdRef.current != null) {
                    params.append('since_id', String(lastSignalIdRef.current));
                }

                const response = await fetch(
                    `${route('teleconsultations.signals.fetch', session.room_id)}?${params.toString()}`,
                    {
                        headers: { Accept: 'application/json' },
                    },
                );

                if (!response.ok) {
                    return;
                }

                const data = await response.json();
                const pc = peerConnectionRef.current;
                if (!pc) {
                    return;
                }

                console.log('Received signals:', data.signals);

                (data.signals as any[]).forEach((signal) => {
                    if (signal.type === 'answer' && !pc.currentRemoteDescription) {
                        console.log('Setting remote description:', signal.payload);
                        // Sanitiza o SDP para compatibilidade entre navegadores
                        const sanitizedSDP = sanitizeSDP(signal.payload.sdp);
                        pc.setRemoteDescription(new RTCSessionDescription({
                            type: signal.payload.type,
                            sdp: sanitizedSDP
                        })).catch(() => {});
                    } else if (signal.type === 'candidate') {
                        console.log('Adding ICE candidate:', signal.payload);
                        pc.addIceCandidate(new RTCIceCandidate(signal.payload)).catch(() => {});
                    }
                });

                if (data.last_id != null) {
                    console.log('Updating last signal ID:', data.last_id);
                    lastSignalIdRef.current = data.last_id as number;
                }
            } catch (error) {
                console.error(error);
            }
        };

        const start = async () => {
            try {
                setIsLoading(true);
                setMediaError(null);

                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                localStreamRef.current = stream;

                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }

                const turnUrl = import.meta.env.VITE_TURN_SERVER_URL || 'turn:localhost:3478';
                const turnUsername = import.meta.env.VITE_TURN_USERNAME || 'medica';
                const turnPassword = import.meta.env.VITE_TURN_PASSWORD || 'secret';

                const pc = new RTCPeerConnection({
                    iceServers: [
                        {
                            urls: [
                                `${turnUrl}?transport=udp`,
                                `${turnUrl}?transport=tcp`,
                            ],
                            username: turnUsername,
                            credential: turnPassword,
                        },
                    ],
                    bundlePolicy: 'max-bundle',
                    rtcpMuxPolicy: 'require',
                });

                peerConnectionRef.current = pc;

                stream.getTracks().forEach((track) => pc.addTrack(track, stream));

                pc.ontrack = (event) => {
                    console.log('🩺 Médico: Recebeu track do paciente!', event.track.kind);
                    const [remoteStream] = event.streams;
                    if (remoteVideoRef.current) {
                        remoteVideoRef.current.srcObject = remoteStream;
                        console.log('🩺 Médico: Vídeo do paciente configurado!');
                    }
                    setConnectionState('connected');
                };

                pc.onicecandidate = (event) => {
                    if (event.candidate) {
                        console.log('🩺 Médico: Enviando ICE candidate');
                        sendSignal('candidate', event.candidate.toJSON());
                    } else {
                        console.log('🩺 Médico: ICE gathering completo');
                    }
                };

                pc.oniceconnectionstatechange = () => {
                    console.log('🩺 Médico: ICE connection state:', pc.iceConnectionState);
                    if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
                        console.log('Médico: Conexão ICE estabelecida!');
                    }
                };

                console.log('🩺 Médico: Criando offer...');
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                console.log('🩺 Médico: Enviando offer para paciente');
                await sendSignal('offer', { type: offer.type, sdp: offer.sdp });

                await fetchSignals();
                pollingRef.current = window.setInterval(fetchSignals, 1500);
                setIsLoading(false);
            } catch (error) {
                console.error('Erro ao iniciar teleconsulta:', error);
                setIsLoading(false);

                if (error instanceof Error) {
                    if (error.name === 'NotAllowedError') {
                        setMediaError('Permissão negada. Por favor, permita o acesso à câmera e ao microfone.');
                    } else if (error.name === 'NotFoundError') {
                        setMediaError('Câmera ou microfone não encontrados no dispositivo.');
                    } else if (error.name === 'NotReadableError') {
                        setMediaError('Câmera ou microfone já estão em uso por outro aplicativo.');
                    } else {
                        setMediaError(`Erro ao acessar mídia: ${error.message}`);
                    }
                } else {
                    setMediaError('Erro desconhecido ao iniciar a teleconsulta.');
                }
            }
        };

        start();

        return () => {
            if (pollingRef.current != null) {
                window.clearInterval(pollingRef.current);
                pollingRef.current = null;
            }

            if (peerConnectionRef.current) {
                peerConnectionRef.current.close();
                peerConnectionRef.current = null;
            }

            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach((track) => track.stop());
                localStreamRef.current = null;
            }
            setConnectionState('disconnected');
        };
    }, [session.room_id]);

    const toggleAudio = () => {
        const stream = localStreamRef.current;
        if (!stream) return;

        const next = !audioEnabled;
        stream.getAudioTracks().forEach((track) => {
            track.enabled = next;
        });
        setAudioEnabled(next);
    };

    const toggleVideo = () => {
        const stream = localStreamRef.current;
        if (!stream) return;

        const next = !videoEnabled;
        stream.getVideoTracks().forEach((track) => {
            track.enabled = next;
        });
        setVideoEnabled(next);
    };

    return (
        <AppLayout
            title="Teleconsulta"
            subtitle="Sala de teleconsulta do médico."
            rightSlot={
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            router.post(route('teleconsultations.end', appointment.id), {}, {
                                preserveScroll: true,
                            })
                        }
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700"
                    >
                        Encerrar teleconsulta
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            router.post(route('teleconsultations.resend', appointment.id), {}, {
                                preserveScroll: true,
                            })
                        }
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-white hover:border-indigo-300 hover:text-indigo-700"
                    >
                        Reenviar link ao paciente
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            navigator.clipboard.writeText(session.patient_join_url);
                            alert('Link do paciente copiado!');
                        }}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-green-50 hover:bg-green-100 text-green-700"
                    >
                        📋 Copiar link do paciente
                    </button>
                    <button
                        type="button"
                        onClick={() => router.get(route('appointments.index'))}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 hover:border-gray-300"
                    >
                        Voltar para agendamentos
                    </button>
                </div>
            }
        >
            <Head title="Teleconsulta" />

            {(usePage().props as any)?.flash?.success && (
                <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-800">
                    {(usePage().props as any).flash.success}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Área de vídeo */}
                {mediaError && (
                    <div className="lg:col-span-3 bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-sm text-red-800 font-medium mb-2">Erro de Acesso</p>
                        <p className="text-xs text-red-700">{mediaError}</p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-3 inline-flex items-center px-3 py-1.5 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700"
                        >
                            Tentar Novamente
                        </button>
                    </div>
                )}

                <div className="lg:col-span-2 bg-black rounded-lg overflow-hidden h-[420px] flex flex-col md:flex-row relative">
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75 z-10">
                            <div className="text-center text-white">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-3"></div>
                                <p className="text-sm">Inicializando câmera e microfone...</p>
                            </div>
                        </div>
                    )}
                    <div className="flex-1 flex items-center justify-center border-b md:border-b-0 md:border-r border-gray-800/60">
                        <video
                            ref={localVideoRef}
                            autoPlay
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                        <video
                            ref={remoteVideoRef}
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover"
                        />
                    </div>
                    {/* Futuro: componente WebRTC com vídeos local/remoto usando session.room_id */}
                    <span className="sr-only">Área de vídeo da teleconsulta (WebRTC a implementar).</span>
                </div>

                <div className="lg:col-span-2 flex justify-center mt-2 text-[11px] text-gray-500">
                    {session.status === 'encerrada' ? (
                        <span className="text-red-600 font-medium">Teleconsulta encerrada.</span>
                    ) : connectionState === 'connected' ? (
                        <span className="text-green-700 font-medium">Paciente conectado à teleconsulta.</span>
                    ) : (
                        <span>Aguardando o paciente entrar na sala.</span>
                    )}
                </div>

                <div className="lg:col-span-2 flex justify-center gap-2 text-xs mt-2">
                    <button
                        type="button"
                        onClick={toggleAudio}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:border-gray-300"
                    >
                        {audioEnabled ? 'Mutar áudio' : 'Ativar áudio'}
                    </button>
                    <button
                        type="button"
                        onClick={toggleVideo}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:border-gray-300"
                    >
                        {videoEnabled ? 'Desligar câmera' : 'Ligar câmera'}
                    </button>
                </div>

                {/* Painel lateral com dados e atalhos clínicos */}
                <div className="space-y-4">
                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 text-sm space-y-3">
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Paciente</p>
                            <p className="text-sm text-gray-900 font-medium">{appointment.patient.name}</p>
                        </div>
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Médico</p>
                            <p className="text-sm text-gray-900 font-medium">{appointment.doctor.name}</p>
                        </div>
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Clínica</p>
                            <p className="text-sm text-gray-900 font-medium">{appointment.clinic.name}</p>
                        </div>
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Data / Hora</p>
                            <p className="text-sm text-gray-900 font-medium">
                                {scheduledAt.toLocaleString('pt-BR')}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Status da sessão</p>
                            <p className="text-xs inline-flex items-center px-2 py-0.5 rounded-full border border-gray-200 text-gray-700 bg-gray-50">
                                {session.status}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Link do paciente</p>
                            <div className="bg-gray-50 border border-gray-200 rounded p-2 text-xs break-all">
                                <a href={session.patient_join_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                    {session.patient_join_url}
                                </a>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    navigator.clipboard.writeText(session.patient_join_url);
                                    alert('Link copiado!');
                                }}
                                className="mt-2 w-full inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 hover:bg-gray-50"
                            >
                                📋 Copiar link
                            </button>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 text-sm">
                        <p className="text-xs uppercase text-gray-500 font-semibold mb-3">Atalhos clínicos</p>
                        <div className="space-y-2">
                            <button
                                type="button"
                                onClick={() =>
                                    router.get(route('appointments.medical-record.edit', appointment.id))
                                }
                                className="w-full inline-flex items-center justify-center px-3 py-2 rounded-lg text-xs font-medium border border-gray-200 hover:border-purple-300 hover:text-purple-700"
                            >
                                Abrir prontuário da consulta
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    router.get(route('appointments.prescriptions.index', appointment.id))
                                }
                                className="w-full inline-flex items-center justify-center px-3 py-2 rounded-lg text-xs font-medium border border-gray-200 hover:border-emerald-300 hover:text-emerald-700"
                            >
                                Ver / emitir receitas
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
