import { useMeeting } from "../../providers/metting-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MeetingRoomDiagram from "./meeting-room-diagram";
import PanoramicCamera from "./panoramic-camera";
import ListUserControl from "../live/list-user-control";
import Discussion from "../discussion";
import { SquareArrowOutUpRight, UsersRound } from "lucide-react";
import LiveMeeting from "../live/live-meeting";
import type { IJitsiMeetExternalApi } from "@jitsi/react-sdk/lib/types";
import MembersGrid from "./members-grid";
import { useState } from "react";
import ModalListUser from "../live/modal-list-user";

interface IOverview {
    setTabSelected: React.Dispatch<React.SetStateAction<string>>
    setJitsiApi: React.Dispatch<React.SetStateAction<IJitsiMeetExternalApi | null>>
}

function Overview(props: IOverview) {
    const { setTabSelected, setJitsiApi } = props

    const { meeting } = useMeeting()

     const [openModalListUser, setOpenModalListUser] = useState(false)
    

    // const linkExportPersonal = `${import.meta.env.VITE_API_URL}/Meeting/ExportPersonal/${meeting.id}`

    return (
        <div className="flex justify-center w-full">
            <div className="w-full">
                <div className="grid grid-cols-9 gap-2">
                    <div className="col-span-7 p-4">
                        <Tabs defaultValue="meetingRoomDiagram">
                            <div className="flex items-center justify-between">
                                <TabsList>
                                    <TabsTrigger value="meetingRoomDiagram">Sơ đồ phòng họp</TabsTrigger>
                                    <TabsTrigger value="panoramicCamera">Camera toàn cảnh</TabsTrigger>
                                    <TabsTrigger value="members">Thành viên</TabsTrigger>
                                    {
                                        meeting.status === 1 &&
                                        <TabsTrigger value="live">Cuộc họp</TabsTrigger>
                                    }

                                </TabsList>

                                {/* <div className="flex items-center gap-4 text-sm">
                                    <a href={linkExportPersonal}>
                                        <Button variant="link">
                                            Xuất danh sách họp
                                        </Button>
                                    </a>
                                </div> */}
                            </div>

                            <TabsContent value="meetingRoomDiagram">
                                <MeetingRoomDiagram />
                            </TabsContent>
                            <TabsContent value="panoramicCamera" forceMount className="data-[state=inactive]:hidden">
                                <PanoramicCamera />
                            </TabsContent>
                            <TabsContent value="members" forceMount className="data-[state=inactive]:hidden">
                                <MembersGrid />
                            </TabsContent>

                            {
                                meeting.status === 1 &&
                                <TabsContent value="live" forceMount className="data-[state=inactive]:hidden">
                                    <LiveMeeting setJitsiApi={setJitsiApi} />
                                </TabsContent>
                            }
                        </Tabs>


                    </div>

                    <div className="col-span-2 bg-white/10 px-4">
                        <div className="flex items-center gap-3 my-2 justify-between">
                            <h3 className="font-semibold text-white">Thành viên</h3>
                            <button onClick={() => setOpenModalListUser(true)}>
                                <UsersRound size={20} className="text-white" />
                            </button>
                        </div>

                        <ListUserControl isMini/>

                        <div className="flex items-center gap-3 my-2 justify-between">
                            <h3 className="font-semibold text-white">Trò chuyện nhanh</h3>
                            <button onClick={() => setTabSelected("discussion")}>
                                <SquareArrowOutUpRight size={20} className="text-white" />
                            </button>
                        </div>

                        <Discussion isMini />
                    </div>
                </div>
            </div >


            <ModalListUser open={openModalListUser} setOpen={setOpenModalListUser} />
        </div >
    )
}

export default Overview