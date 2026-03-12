import rootApi from "./root-api";

interface IParseVoiceCommand {
    transcript: string
    meetingId: string
}

const path = {
    parseVoiceCommand: "/VoiceCommand/ParseVoiceCommand",
};

const parseVoiceCommand = async (data: IParseVoiceCommand) => {
    return await rootApi(
        {
            url: path.parseVoiceCommand,
            method: "post",
            data: data,
        }
    )
};

export {
    parseVoiceCommand,
};

