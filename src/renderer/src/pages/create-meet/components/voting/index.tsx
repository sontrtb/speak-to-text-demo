import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import ModalCreateVote from "./modal-create-vote"
import type { ICreateRoomForm } from "../../validaton"
import { useFormContext, useWatch } from "react-hook-form"
import { Trash2 } from "lucide-react"
import Empty from "@/components/ui/empty"
import FileUi from "@/components/file-ui"

function Voting() {
    const { control, setValue, getValues } = useFormContext<ICreateRoomForm>()

    const [openModalCreate, setOpenModalCreate] = useState(false)

    const votes = useWatch({
        control,
        name: "votes",
    });

    const deleteVote = (id: string) => {
        const newVotes = getValues("votes")?.filter(v => v.id !== id)
        setValue("votes", newVotes)
    }

    return (
        <Card className="h-[calc(100vh-216px)]">
            <CardHeader className="flex justify-end">
                <Button
                    type="button"
                    onClick={() => setOpenModalCreate(true)}
                >
                    Tạo biểu quyết mới
                </Button>
            </CardHeader>
            <CardContent>
                {
                    votes?.map((vote) => (
                        <div key={vote.id} className="rounded-lg p-2 pl-4 mt-4 flex justify-between bg-primary/30">
                            <div>
                                <p className="font-semibold text-text">{vote.name}</p>
                                <p className="text-xs text-text/80">{vote.time} phút</p>
                                {
                                    vote.files.map(file => (
                                        <FileUi
                                            key={file?.id}
                                            file={file!}
                                        />
                                    ))
                                }
                            </div>
                            <Button
                                variant="destructive"
                                onClick={() => deleteVote(vote.id!)}
                            >
                                <Trash2 />
                            </Button>
                        </div>
                    ))
                }

                {
                    (!votes || votes.length === 0) &&  <Empty />
                }
            </CardContent>

            <ModalCreateVote
                open={openModalCreate}
                setOpen={setOpenModalCreate}
            />
        </Card>
    )
}

export default Voting