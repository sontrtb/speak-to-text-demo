import rootApi from "./root-api";

const path = {
    transcribe: "/transcribe",
    translate: "/translate"
};

type ITranscribeResponse = {
    message: string;
};

type ITranslateResponse = {
    message: string;
    messageVi: string;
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

const translate = async (file: File) => {
    const formData = new FormData()

    formData.append("file", file)

    return await rootApi(
        {
            url: path.translate,
            method: "post",
            data: formData,
            baseURL: import.meta.env.VITE_API_TRANSCRIBE_URL
        },
        {
            isFile: true,
            withToastError: false,
            isFullResponse: true
        }
    ) as ITranslateResponse[];
};

export {
    transcribe,
    translate
};

