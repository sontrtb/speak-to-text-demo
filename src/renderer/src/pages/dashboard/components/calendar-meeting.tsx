import { Calendar, CalendarDayButton } from "@/components/ui/calendar"
import { Card, CardContent } from "@/components/ui/card"
import { useDate } from "../providers/date-select-provider";
import { listMeeting } from "@/apis/meeting";
import type { IListMeetingParams } from "@/apis/meeting";
import moment from "moment";
import { useQuery } from "@tanstack/react-query";
import keyQuery from "@/apis/keyQuery";

function CalendarMeeting() {
    const { date, setDate } = useDate();

    const params: IListMeetingParams = {
        StartDate: moment().format("YYYY-MM-DD"),
        EndDate: moment().endOf("M").format("YYYY-MM-DD")
    }
    const listMeetingQuery = useQuery({
        queryFn: () => listMeeting(params),
        queryKey: [keyQuery.listMeeting, params]
    })

    return (
        <div>
            <Calendar
                mode="single"
                selected={date}
                className="rounded-lg border w-full"
                captionLayout="dropdown"
                onSelect={(d) => {
                    if (d) {
                        setDate(d)
                    }
                }}
                components={{
                    DayButton: ({ children, modifiers, day, ...props }) => {
                        const isMeet = listMeetingQuery.data?.data?.dates.find(d => d === moment(day.date).format("YYYY-MM-DD"))
                            day.date.getDay() === 0 || day.date.getDay() === 6
                        return (
                            <CalendarDayButton day={day} modifiers={modifiers} {...props}>
                                {children}
                                {isMeet && (
                                    <div className="h-1 w-1 rounded-full bg-red-600"/>
                                )}
                            </CalendarDayButton>
                        )
                    },
                }}
            />

            <p className="font-semibold my-4">Lịch sắp tới</p>

            <div className="h-[calc(100vh-470px)] overflow-y-auto hide-scrollbar">
                {
                    listMeetingQuery.data?.data?.data?.map((meet, index) => (
                        <Card key={index} className="mb-2">
                            <CardContent className="flex gap-4 items-center">
                                <div className="text-center">
                                    <p className="text-primary text-2xl font-bold">{moment(meet.startDate ?? undefined).format("DD")}</p>
                                    <p className="text-xs">T{moment(meet.startDate ?? undefined).format("M")}</p>
                                </div>
                                <div>
                                    <p className="font-semibold">{meet.name}</p>
                                    <p className="text-xs">{moment(meet.startDate).format("HH:mm")}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                }
            </div>

        </div>
    )
}

export default CalendarMeeting