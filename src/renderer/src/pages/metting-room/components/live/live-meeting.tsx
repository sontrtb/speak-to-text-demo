import { JitsiMeeting } from "@jitsi/react-sdk";
import type { IJitsiMeetExternalApi } from "@jitsi/react-sdk/lib/types";
import { useMeeting } from "../../providers/metting-provider";
import { useUserStore } from "@/stores/useUserStore";
// import { Fullscreen } from "lucide-react";
import { useUserMeeting } from "../../providers/user-metting-provider";
import { useMutation } from "@tanstack/react-query";
import { startRecording } from "@/apis/meeting";

interface LiveMeetingProps {
    setJitsiApi: React.Dispatch<React.SetStateAction<IJitsiMeetExternalApi | null>>
}

function LiveMeeting(props: LiveMeetingProps) {
    const { setJitsiApi } = props

    const { meeting } = useMeeting()
    const { user } = useUserStore()

    const { refetch, isMainMember } = useUserMeeting()

    const startRecordingMutation = useMutation({
        mutationFn: startRecording
    })

    console.log("user", user)

    return (
        <div className="relative w-full h-[calc(100vh-190px)] bg-black overflow-hidden rounded-lg">
            <JitsiMeeting
                domain={import.meta.env.VITE_JITSI_API_URL}
                roomName={`${meeting.id}HostServer${import.meta.env.VITE_JITSI_HOST_SERVER}`}
                configOverwrite={{
                    toolbarButtons: [],
                    prejoinConfig: {
                        enabled: false
                    },
                    startWithAudioMuted: true,
                    disableModeratorIndicator: true,
                    startScreenSharing: true,
                    enableEmailInStats: false,
                    tileViewEnabled: true
                }}
                interfaceConfigOverwrite={{
                    DISABLE_JOIN_LEAVE_NOTIFICATIONS: true
                }}
                userInfo={{
                    displayName: user?.accountInfo.fullName ?? user?.accountInfo.userName ??"AN",
                    email: user?.accountInfo.email ?? "",
                }}
                onApiReady={(externalApi) => {
                    setJitsiApi(externalApi)

                    // sửa avatar
                    externalApi.executeCommand(
                        "avatarUrl",
                        `${import.meta.env.VITE_API_URL}/File/Image/${user?.accountInfo.avatarFileId}`
                    );

                    // config share màn hình
                    if (window.electronAPI) {
                        externalApi.on('_requestDesktopSources', async (request, callback) => {
                            const { options } = request

                            window.electronAPI.getDesktopSources(options)
                                .then((sources) => {
                                    callback({ sources })
                                    console.log("getParticipantsInfo", externalApi.getParticipantsInfo())
                                })
                                .catch((error) => {
                                    callback({ error })
                                })
                        })
                    }

                    // Có người mới join
                    externalApi.on("participantJoined", refetch);
                    // Có người rời phòng
                    externalApi.on("participantLeft", refetch);

                    externalApi.addListener("videoConferenceJoined", (event) => {
                        if (isMainMember) {
                            // set thằng chủ chính là chủ trong jitsi
                            externalApi.executeCommand('grantModerator', event.id);

                            // bắt đầu ghi hình luôn khi là chủ
                            externalApi.executeCommand('startRecording', {
                                mode: 'file',
                                shouldShare: false,
                                transcription: false,
                                extraMetadata: {
                                    title: `${meeting.id}+ServerURL:${import.meta.env.VITE_API_URL.replace('/api', '')}`,
                                },
                            });
                            startRecordingMutation.mutate(meeting.id)
                        }
                    });
                }}
                getIFrameRef={(iframeRef) => {
                    iframeRef.style.height = '100%';
                    iframeRef.style.width = '100%';
                }}
            />

            {/* <button className="absolute z-60 top-2 right-2 bg-white p-1 rounded-lg cursor-pointer">
                <Fullscreen size={32} />
            </button> */}
        </div>
    )
}

export default LiveMeeting

