import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import useVadSpeakTranslate from "@/hooks/use-vad-speak-translate"
import useVadSpeakToText from "@/hooks/use-vad-speak-to-text";

function DemoSpeakToText() {
    const speakTranslate = useVadSpeakTranslate({ defaultStart: false })
    const speakToText = useVadSpeakToText({ defaultStart: false })

    return (
        <div className="flex flex-col justify-center items-center h-screen gap-10">
            <Card>
                <CardContent className="w-[50vw]">
                    <CardHeader>
                        <CardTitle className="text-text">{`Giọng nói - Văn bản `}</CardTitle>
                    </CardHeader>

                    <div className="pt-4 px-4">
                        <p className="text-white/50 text-xs">Trạng thái: {speakToText.listening ? "Đang nghe..." : "Tạm dừng"}</p>

                        <p className="text-white my-6">{speakToText.text}</p>

                        <div className="gap-3 flex justify-center">
                            <Button onClick={speakToText.start}>Bắt đầu</Button>
                            <Button onClick={speakToText.pause}>Dừng</Button>
                        </div>
                    </div>

                </CardContent>
            </Card>

            <Card>
                <CardContent className="w-[50vw]">
                    <CardHeader>
                        <CardTitle className="text-text">Dịch tiếng Anh</CardTitle>
                    </CardHeader>

                    <div className="pt-4 px-4">
                        <p className="text-white/50 text-xs">Trạng thái: {speakTranslate.listening ? "Đang nghe..." : "Tạm dừng"}</p>

                        <p className="text-white my-6">{speakTranslate.text}</p>

                        <div className="gap-3 flex justify-center">
                            <Button onClick={speakTranslate.start}>Bắt đầu</Button>
                            <Button onClick={speakTranslate.pause}>Dừng</Button>
                        </div>
                    </div>

                </CardContent>
            </Card>

        </div>
    )
}

export default DemoSpeakToText