import { listMeeting } from "@/apis/meeting"
import type { IListMeetingParams, IMeeting } from "@/apis/meeting";
import { useQuery } from "@tanstack/react-query"
import moment from "moment";
import { useDate } from "../providers/date-select-provider";
import keyQuery from "@/apis/keyQuery";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import MyMeetingList from "./my-meeting-list";
import { useMemo } from "react";

interface IMyMeeting {
    searchString: string
}

function MyMeeting(props: IMyMeeting) {
    const {searchString} = props;

    const { date } = useDate();

    const params: IListMeetingParams = {
        expectedStartTime: moment(date).format("YYYY-MM-DD")
    }
    const listMeetingQuery = useQuery({
        queryFn: () => listMeeting(params),
        queryKey: [keyQuery.listMeeting, params]
    })

    const dataTab = useMemo(() => {
        const upcoming: IMeeting[] = [];
        const live: IMeeting[] = [];
        const end: IMeeting[] = [];

        const listMeetingSearch = listMeetingQuery.data?.data?.data?.filter(s => s.name.includes(searchString))

        listMeetingSearch?.forEach(m => {
            if(m.status === 0) {
                upcoming.push(m)
            } else if(m.status == 1) {
                live.push(m)
            } else {
                end.push(m)
            }
        })

        return {
            upcoming,
            live,
            end
        }
    }, [listMeetingQuery.data?.data?.data, searchString])
    
    return (
        <div className="mt-4">
            <p className="font-semibold pb-2 text-text">Cuộc họp của tôi</p>

            <Tabs defaultValue="live">
                <TabsList>
                    <TabsTrigger value="upcoming">Sắp diễn ra</TabsTrigger>
                    <TabsTrigger value="live">Đang diễn ra</TabsTrigger>
                    <TabsTrigger value="end">Kết thúc</TabsTrigger>
                </TabsList>
                <TabsContent value="upcoming">
                    <MyMeetingList data={dataTab.upcoming}/>
                </TabsContent>
                <TabsContent value="live">
                    <MyMeetingList data={dataTab.live}/>
                </TabsContent>
                <TabsContent value="end">
                    <MyMeetingList data={dataTab.end}/>
                </TabsContent>
            </Tabs>

          
        </div>
    )
}

export default MyMeeting