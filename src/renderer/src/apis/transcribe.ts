import rootApi from "./root-api";

const path = {
    transcribe: "/transcribe",
};

type ITranscribeResponse = {
    message: string;
};

const transcribe = async (file: File) => {
    const formData = new FormData()

    formData.append("file", file)

    return await rootApi(
        {
            url: path.transcribe,
            method: "post",
            data: formData,
            baseURL: import.meta.env.VITE_API_TRANSCRIBE_URL
        },
        {
            isFile: true,
            withToastError: false,
            isFullResponse: true
        }
    ) as ITranscribeResponse[];
};

export {
    transcribe,
};

