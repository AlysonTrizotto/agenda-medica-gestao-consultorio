import { useEffect, useRef, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';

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
}

interface PatientRoomPageProps {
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

    // Debug: linhas a=rtcp-fb no SDP original
    const originalRtcpFbLines = lines.filter(l => l.trim().toLowerCase().startsWith('a=rtcp-fb:'));
    if (originalRtcpFbLines.length > 0) {
        console.log('SDP original contém linhas rtcp-fb:', originalRtcpFbLines);
    } else {
        console.log('SDP original NÃO contém linhas rtcp-fb');
    }
    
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
        if (trimmed.toLowerCase().startsWith('a=rtcp-fb:')) {
            return false;
        }
        
        return true;
    });
    
    // Debug: mostrar payload types marcados para remoção
    console.log('Payload types marcados para remoção:', Array.from(problematicPayloadTypes));
    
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
                console.log(`Linha ${header[0]} ORIGINAL:`, trimmed);
                console.log(`Payload types ANTES da limpeza:`, payloadTypes);
                // Remove payload types marcados para exclusão
                const cleanedPayloadTypes = payloadTypes.filter(pt => !problematicPayloadTypes.has(pt));
                console.log(`Payload types DEPOIS da limpeza:`, cleanedPayloadTypes);
                const cleanedLine = [...header, ...cleanedPayloadTypes].join(' ');
                console.log(`Linha ${header[0]} LIMPA:`, cleanedLine);
                return cleanedLine;
            }
        }
        return line;
    });

    // Debug: garantir que nenhuma linha a=rtcp-fb reste após sanitize
    const sanitizedRtcpFbLines = cleanedLines.filter(l => l.trim().toLowerCase().startsWith('a=rtcp-fb:'));
    if (sanitizedRtcpFbLines.length > 0) {
        console.log('SDP após sanitize AINDA contém rtcp-fb (algo errado):', sanitizedRtcpFbLines);
    } else {
        console.log('SDP após sanitize sem nenhuma linha rtcp-fb');
    }
    
    // Debug: mostrar linhas a=rtpmap restantes (para detectar inconsistências)
    const remainingRtpmap = cleanedLines.filter(l => l.trim().startsWith('a=rtpmap:'));
    console.log('Linhas a=rtpmap restantes no SDP:', remainingRtpmap);
    
    console.log('SDP sanitizado com sucesso!');
    return cleanedLines.join('\n');
}

export default function PatientRoom() {
    const { appointment, session } = usePage().props as unknown as PatientRoomPageProps;

    const localVideoRef = useRef<HTMLVideoElement | null>(null);
    const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const lastSignalIdRef = useRef<number | null>(null);
    const pollingRef = useRef<number | null>(null);
    const hasAnsweredRef = useRef<boolean>(false);

    const [audioEnabled, setAudioEnabled] = useState(true);
    const [videoEnabled, setVideoEnabled] = useState(true);
    const [remoteConnected, setRemoteConnected] = useState(false);
    const [mediaError, setMediaError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const scheduledAt = new Date(appointment.scheduled_at);

    useEffect(() => {
        console.log('🤒 PatientRoom montado! Room ID:', session.room_id, 'Status:', session.status);
        
        if (session.status === 'encerrada') {
            console.log('⚠️ Sessão já encerrada, não iniciando WebRTC');
            return undefined;
        }

        const getCsrfToken = () =>
            ((document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null)?.content ?? '');

        const sendSignal = async (type: 'offer' | 'answer' | 'candidate', payload: any) => {
            console.log('Paciente: Enviando sinal:', type);
            try {
                const response = await fetch(route('teleconsultations.signals.store', session.room_id), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                        Accept: 'application/json',
                    },
                    body: JSON.stringify({
                        role: 'patient',
                        type,
                        payload,
                    }),
                });
                console.log('Paciente: Sinal enviado com sucesso:', type, 'Status:', response.status);
                
                if (!response.ok) {
                    const text = await response.text();
                    console.error('Erro ao enviar sinal:', response.status, text);
                }
            } catch (error) {
                console.error('Erro na requisição de sinal:', error);
            }
        };

        const handleIncomingSignals = async (signals: any[]) => {
            const pc = peerConnectionRef.current;
            if (!pc) return;

            for (const signal of signals) {
                if (signal.type === 'offer' && !pc.currentRemoteDescription) {
                    console.log('🤒 Paciente: Recebeu offer do médico');

                    const originalSdp: string = signal.payload.sdp || '';
                    const originalRtcpFbLines = originalSdp
                        .split('\n')
                        .filter((l) => l.trim().toLowerCase().startsWith('a=rtcp-fb:'));
                    console.log('SDP original (linhas rtcp-fb):', originalRtcpFbLines);

                    // Sanitiza o SDP para compatibilidade entre navegadores
                    const sanitizedSDP = sanitizeSDP(originalSdp);

                    const sanitizedRtcpFbLines = sanitizedSDP
                        .split('\n')
                        .filter((l) => l.trim().toLowerCase().startsWith('a=rtcp-fb:'));
                    console.log('SDP pós sanitize (linhas rtcp-fb):', sanitizedRtcpFbLines);

                    // Passo extra de segurança: remover qualquer linha restante com rtcp-fb
                    const finalSDP = sanitizedSDP
                        .split('\n')
                        .filter((line) => !line.trim().toLowerCase().startsWith('a=rtcp-fb:'))
                        .join('\n');

                    const finalRtcpFbLines = finalSDP
                        .split('\n')
                        .filter((l) => l.trim().toLowerCase().startsWith('a=rtcp-fb:'));
                    if (finalRtcpFbLines.length > 0) {
                        console.log('SDP final ainda contém rtcp-fb (deveria ser removido):', finalRtcpFbLines);
                    } else {
                        console.log('SDP final sem nenhuma linha rtcp-fb');
                    }

                    console.log('Tamanho do SDP final enviado para setRemoteDescription:', finalSDP.length);

                    // Debug: mostrar seção de vídeo COMPLETA do SDP final
                    const videoSectionMatch = finalSDP.match(/m=video[\s\S]*?(?=m=|$)/);
                    if (videoSectionMatch) {
                        console.log('Seção m=video COMPLETA do SDP final:');
                        console.log(videoSectionMatch[0]);
                    }

                    let remoteDescriptionApplied = false;

                    try {
                        await pc.setRemoteDescription(
                            new RTCSessionDescription({
                                type: signal.payload.type,
                                sdp: finalSDP,
                            }),
                        );
                        remoteDescriptionApplied = true;
                        console.log('Remote description aplicada com vídeo (SDP completo).');
                    } catch (err) {
                        console.error('Erro ao setar remote description com vídeo:', err);

                        // Fallback: tentar SDP somente com áudio (remove completamente a seção de vídeo
                        // e também qualquer linha a=group:BUNDLE que referencie mids inexistentes)
                        let audioOnlySdp = finalSDP.replace(/m=video[\s\S]*?(?=m=|$)/, '');
                        audioOnlySdp = audioOnlySdp.replace(/^a=group:BUNDLE.*$/gm, '');
                        console.log('Tentando fallback SDP somente áudio (sem m=video e sem a=group:BUNDLE)...');

                        try {
                            await pc.setRemoteDescription(
                                new RTCSessionDescription({
                                    type: signal.payload.type,
                                    sdp: audioOnlySdp,
                                }),
                            );
                            remoteDescriptionApplied = true;
                            console.log('Remote description aplicada com fallback somente áudio.');
                        } catch (err2) {
                            console.error('Fallback somente áudio também falhou ao setar remote description:', err2);
                        }
                    }

                    if (!remoteDescriptionApplied) {
                        console.log(
                            'Não foi possível aplicar remoteDescription, ignorando criação de answer para este offer.',
                        );
                        continue;
                    }

                    if (!hasAnsweredRef.current) {
                        console.log('🤒 Paciente: Criando answer...');
                        const answer = await pc.createAnswer();
                        await pc.setLocalDescription(answer);
                        console.log('🤒 Paciente: Enviando answer para médico');
                        await sendSignal('answer', { type: answer.type, sdp: answer.sdp });
                        hasAnsweredRef.current = true;
                    }
                } else if (signal.type === 'candidate') {
                    console.log('🤒 Paciente: Recebeu ICE candidate do médico');

                    // Evita erro InvalidStateError quando ainda não há remoteDescription
                    if (!pc.currentRemoteDescription) {
                        console.log('Ignorando ICE candidate porque remoteDescription ainda é nula.');
                        continue;
                    }

                    await pc
                        .addIceCandidate(new RTCIceCandidate(signal.payload))
                        .catch((err) => {
                            console.error('Erro ao adicionar ICE candidate:', err);
                        });
                }
            }
        };

        const fetchSignals = async () => {
            try {
                const params = new URLSearchParams({ role: 'patient' });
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
                await handleIncomingSignals(data.signals as any[]);

                if (data.last_id != null) {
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
                    console.log('🤒 Paciente: Recebeu track do médico!', event.track.kind);
                    const [remoteStream] = event.streams;
                    if (remoteVideoRef.current) {
                        remoteVideoRef.current.srcObject = remoteStream;
                        console.log('🤒 Paciente: Vídeo do médico configurado!');
                    }
                    setRemoteConnected(true);
                };

                pc.onicecandidate = (event) => {
                    if (event.candidate) {
                        console.log('🤒 Paciente: Enviando ICE candidate');
                        sendSignal('candidate', event.candidate.toJSON());
                    } else {
                        console.log('🤒 Paciente: ICE gathering completo');
                    }
                };

                pc.oniceconnectionstatechange = () => {
                    console.log('🤒 Paciente: ICE connection state:', pc.iceConnectionState);
                    if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
                        console.log('Paciente: Conexão ICE estabelecida!');
                    }
                };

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
            setRemoteConnected(false);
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
        <div className="min-h-screen bg-gray-100 flex flex-col">
            <Head title="Teleconsulta" />

            <header className="w-full bg-white border-b border-gray-200 py-3 px-4 flex items-center justify-between">
                <div>
                    <p className="text-xs uppercase text-gray-500 font-semibold">Teleconsulta</p>
                    <p className="text-sm font-medium text-gray-900">{appointment.clinic.name}</p>
                </div>
                <div className="text-right">
                    <p className="text-[11px] text-gray-500">Médico responsável</p>
                    <p className="text-sm font-medium text-gray-900">{appointment.doctor.name}</p>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-4">
                <div className="max-w-3xl w-full space-y-4">
                    <div className="bg-white border border-gray-200 rounded-lg p-4 text-sm">
                        <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Paciente</p>
                        <p className="text-sm text-gray-900 font-medium mb-2">{appointment.patient.name}</p>
                        <p className="text-xs text-gray-600">
                            Teleconsulta agendada para{' '}
                            <span className="font-medium">
                                {scheduledAt.toLocaleString('pt-BR')}
                            </span>
                        </p>
                    </div>

                    {mediaError && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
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

                    <div className="bg-black rounded-lg overflow-hidden h-[380px] flex flex-col md:flex-row relative">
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
                        <span className="sr-only">Área de vídeo da teleconsulta.</span>
                    </div>

                    <div className="space-y-1 text-center max-w-xl mx-auto">
                        <p className="text-[11px] text-gray-500">
                            {session.status === 'encerrada' ? (
                                <span className="text-red-600 font-medium">Teleconsulta encerrada.</span>
                            ) : remoteConnected ? (
                                <span className="text-green-700 font-medium">Médico conectado à teleconsulta.</span>
                            ) : (
                                'Aguardando o médico entrar na sala.'
                            )}
                        </p>
                        <p className="text-[11px] text-gray-500">
                            Status da sessão: <span className="font-medium text-gray-700">{session.status}</span>
                        </p>
                        <p className="text-[11px] text-gray-500">
                            Permita o acesso à câmera e ao microfone do seu dispositivo quando solicitado pelo
                            navegador para participar da teleconsulta.
                        </p>
                        <div className="flex justify-center gap-2 mt-1">
                            <button
                                type="button"
                                onClick={toggleAudio}
                                className="inline-flex items-center px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:border-gray-300 text-[11px]"
                            >
                                {audioEnabled ? 'Mutar áudio' : 'Ativar áudio'}
                            </button>
                            <button
                                type="button"
                                onClick={toggleVideo}
                                className="inline-flex items-center px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:border-gray-300 text-[11px]"
                            >
                                {videoEnabled ? 'Desligar câmera' : 'Ligar câmera'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
