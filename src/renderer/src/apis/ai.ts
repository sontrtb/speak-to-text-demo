import rootApi from "./root-api";

export interface IMessageAI {
    answer: string;
    sources: {
        file: string;
    }[]
}

export interface IAskAIBody {
    question: string
}

const path = {
    askAi: "/Ai/Ask"
};

const askAi = async (body: IAskAIBody) => {
    return await rootApi(
        {
            url: path.askAi,
            method: "post",
            data: body
        },
        {
            withToastError: false,
            isFullResponse: true
        }
    ) as IMessageAI;
};

export {
    askAi,
};

