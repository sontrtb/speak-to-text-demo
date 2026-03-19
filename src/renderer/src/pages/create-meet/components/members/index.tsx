import { Card, CardContent } from "@/components/ui/card"
import { Controller } from "react-hook-form"
import type { UseFormReturn } from "react-hook-form";
import type { ICreateRoomForm } from "../../validaton"
import MembersTree from "./members-tree"
import { useQuery } from "@tanstack/react-query";
import { buildTreeOrgAndUser } from "@/apis/meeting";
import keyQuery from "@/apis/keyQuery";

function Members({ form }: { form: UseFormReturn<ICreateRoomForm> }) {

    const buildTreeOrgAndUserQuery = useQuery({
        queryFn: buildTreeOrgAndUser,
        queryKey: [keyQuery.buildTreeOrgAndUser],
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
    })
    const rawData = buildTreeOrgAndUserQuery.data?.data

    return (
        <Card className="h-[calc(100vh-216px)]">
            <CardContent>
                <Controller
                    name="personal"
                    control={form.control}
                    render={({ field }) => (
                        <MembersTree
                            rawData={rawData}
                            onChange={(selection) => {
                                const users = Object.entries(selection).map(([key, value]) => ({
                                    id: key,
                                    ...rawData?.find(item => item.id === key),
                                    ...value,
                                }
                                ))
                                field.onChange(users)
                            }}
                        />
                    )}
                />
            </CardContent>
        </Card>
    )
}

export default Members