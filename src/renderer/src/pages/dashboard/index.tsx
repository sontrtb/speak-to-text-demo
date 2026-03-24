import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import Title from "@/components/ui/title"
// import { Link, Video } from "lucide-react"
import MyMeeting from "./components/my-meeting"
import CalendarMeeting from "./components/calendar-meeting"
import { DateProvider } from "./providers/date-select-provider"
import ModalCreateMeet from "./components/modal-create-meet"
import { useState } from "react"
import { Link as LinkRouter } from "react-router-dom"
import ModalJoinMeet from "./components/modal-join-meet"
import { useRightStore } from "@/stores/useRightStore"
import { EManagerMeeting } from "@/apis/auth"

function DashboardPage() {
    const { right } = useRightStore()

    const [searchString, setSearchString] = useState("")

    const [openCreateMeet, setOpenCreateMeet] = useState(false)
    const [openJoinMeet, setOpenJoinMeet] = useState(false)

    // const createRoom = () => {
    //     setOpenCreateMeet(true)
    // }

    // const joinRoom = () => {
    //     setOpenJoinMeet(true)
    // }

    return (
        <DateProvider>
            <div className="p-4 flex gap-4">
                <Card className="flex-1 p-0">
                    <CardContent>
                        <div className="flex justify-between items-center mt-2">
                            <Title>Trang chủ</Title>

                            {
                                right.includes(EManagerMeeting.CREATE_MEETING) &&
                                <LinkRouter to="/create-meet">
                                    <Button>
                                        + Tạo cuộc họp
                                    </Button>
                                </LinkRouter>
                            }
                        </div>

                        <Input
                            className="my-4"
                            placeholder="Tìm kiếm cuộc họp..."
                            onChange={e => setSearchString(e.target.value)}
                        />

                        {/* <div className="flex mt-4 gap-4">
                        <Card
                            className="flex-1 py-6 bg-linear-to-br from-[#003d82] to-[#00509e]"
                            onClick={createRoom}
                        >
                            <CardContent className="flex flex-col items-center text-white">
                                <div className="h-10 w-10 mb-2 rounded-full bg-white/20 flex items-center justify-center">
                                    <Video />
                                </div>

                                <p className="font-semibold text-white">Cuộc họp mới</p>
                                <p className="text-xs">Tạo cuộc họp ngay</p>
                            </CardContent>

                        </Card>

                        <Card
                            className="flex-1 py-6 border-2 border-[#003d82]"
                            onClick={joinRoom}
                        >
                            <CardContent className="flex flex-col items-center ">
                                <div className="h-10 w-10 mb-2 rounded-full flex items-center justify-center bg-[#003d82]/10">
                                    <Link className="text-[#003d82]" />
                                </div>

                                <p className="font-semibold text-[#003d82]">Tham gia họp</p>
                                <p className="text-xs">Nhập mã cuộc họp</p>
                            </CardContent>

                        </Card>
                    </div> */}

                        <MyMeeting searchString={searchString}/>
                    </CardContent>
                </Card>

                <div className="col-span-2 w-75">
                    <CalendarMeeting />
                </div>
            </div>

            <ModalCreateMeet
                open={openCreateMeet}
                setOpen={setOpenCreateMeet}
            />

            <ModalJoinMeet
                open={openJoinMeet}
                setOpen={setOpenJoinMeet}
            />
        </DateProvider>
    )
}

export default DashboardPage