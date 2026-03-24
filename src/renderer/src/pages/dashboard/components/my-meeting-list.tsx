import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { cn } from "@/lib/utils";
import { Calendar, Clock, Users, Video } from "lucide-react"
import moment from "moment";
import { useNavigate } from "react-router-dom";
import type { IMeeting } from "@/apis/meeting";
import Empty from "@/components/ui/empty";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar";
import getInitials from "@/lib/get-initials";
import { useUserStore } from "@/stores/useUserStore";

interface IMyMeetingList {
    data: IMeeting[]
}

function MyMeetingList(props: IMyMeetingList) {
    const { data } = props;

    const navigate = useNavigate()

    const { user } = useUserStore()

    const renderStatusUi = (status: number) => {
        let color = "bg-gray-500"
        let text = "Không xác định"
        let colorButton
        let textButton
        switch (status) {
            case 0:
                text = "Sắp diễn ra"
                color = "bg-blue-500"
                textButton = "Tham gia"
                break
            case 1:
                text = "Đang diễn ra"
                color = "bg-green-600"
                // colorButton = "bg-green-600"
                textButton = "Vào phòng họp"
                break
            case 2:
                text = "Kết thúc"
                color = "bg-gray-600"
                // colorButton = "bg-gray-600"
                textButton = "Xem lại"
                break
        }

        return {
            color, text, colorButton, textButton
        }
    }

    const onClickBtnMeet = (meet: IMeeting) => {
        navigate(`/meeting-room/${meet.id}`)
    }

    return (
        <div className="h-[calc(100vh-240px)] overflow-y-auto hide-scrollbar">
            {
                data.length === 0 &&
                <Empty text="Không có cuộc họp nào" />
            }
            {
                data.map((meet) => {
                    const personalMain = meet.personal.find(m => m.isChuTri)

                    const isAction = meet.personal.find(m => m.userName === user?.accountInfo.userName)

                    const { color, text, colorButton, textButton } = renderStatusUi(meet.status)

                    return (
                        <Card className="mb-4 text-white bg-transparent" key={meet.id}>
                            <CardContent className="flex gap-2 flex-col">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold text-lg">{meet.name}</p>
                                    <Badge className={color}>{text}</Badge>
                                </div>


                                <p>Tổ chức: {personalMain?.fullName}</p>

                                <div className="flex gap-2 items-center">
                                    <Calendar size={18} />
                                    <p>
                                        {moment(meet.startDate ?? meet.expectedStartTime).format("DD/MM/YYYY")}
                                    </p>
                                </div>

                                <div className="flex gap-2 items-center">
                                    <Clock size={18} />
                                    <p>
                                        {moment(meet.startDate ?? meet.expectedStartTime).format("HH:mm")}
                                    </p>
                                </div>

                                <div className="flex gap-2 items-center">
                                    <Users size={18} />
                                    <p>{meet.personal.length} người tham gia</p>
                                </div>
                            </CardContent>
                            <CardFooter className="justify-between">
                                <AvatarGroup>
                                    {
                                        meet.personal.slice(0, 4).map(p => (
                                            <Avatar>
                                                <AvatarImage
                                                    src={`${import.meta.env.VITE_API_URL}/File/Image/${p.avatarFileId}`}
                                                    alt="@shadcn"
                                                />
                                                <AvatarFallback>{getInitials(p.fullName ?? p.userName)}</AvatarFallback>
                                            </Avatar>
                                        ))
                                    }
                                    {
                                        !!meet.personal.slice(4).length &&
                                        <AvatarGroupCount>+{meet.personal.slice(0, 4).length}</AvatarGroupCount>
                                    }
                                </AvatarGroup>
                                {
                                    isAction &&
                                    <Button
                                        className={cn("", colorButton)}
                                        onClick={() => onClickBtnMeet(meet)}
                                    >
                                        <Video />
                                        {textButton}
                                    </Button>
                                }
                            </CardFooter>
                        </Card>
                    )
                })
            }
        </div>
    )
}

export default MyMeetingList