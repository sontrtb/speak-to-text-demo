import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import getInitials from "@/lib/get-initials"
import { useUserMeeting } from "@/pages/metting-room/providers/user-metting-provider"

function ListUserWellcome() {
    const { members } = useUserMeeting()

    return (
        <div className="space-y-2">
            {
                members.map(m => (
                    <Card key={m.id}>
                        <CardContent>
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex gap-4 items-center">
                                    <Avatar size="lg">
                                        <AvatarImage
                                            src={`${import.meta.env.VITE_API_URL}/File/Image/${m.avatarFileId}`}
                                            alt="@shadcn"
                                        />
                                        <AvatarFallback>{getInitials(m.fullName ?? m.userName)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="text-lg font-semibold text-text">
                                            Đồng chí: {m.fullName ?? m.userName}
                                        </p>
                                        <p className="text-gray-200">
                                            {m.title?.name}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))
            }
        </div>
    )
}

export default ListUserWellcome