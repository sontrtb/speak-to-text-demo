import BackgroundAuth from "@/components/background-auth"
import logoBca from "@/assets/logo_bca.png";
import { useState } from "react";

function SecondScreenPage() {
    const [name, setName] = useState("Nguyễn Văn A")

    return (
        <BackgroundAuth>
            <div className="text-center flex justify-between flex-col items-center">
                <img
                    src={logoBca}
                    alt="Logo C06 Bộ Công an"
                    className="w-32 h-32 object-contain mb-16"
                />

                {
                    name.length > 0 &&
                    <h1 className="text-7xl font-bold text-white mb-4 tracking-tight">
                        {name}
                    </h1>
                }
            </div>
        </BackgroundAuth>
    )
}

export default SecondScreenPage