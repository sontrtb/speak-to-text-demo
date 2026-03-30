import rootApi from "./root-api";

interface IParseVoiceCommand {
    transcript: string
    meetingId: string
}

type IDeviceType = 'light' | 'ac' | 'screen' | 'speaker' | 'projector' | 'light_secondary'

interface IBaseCommand {
    deviceType: IDeviceType
    intent: string
    deviceIndex?: number | null
    confidence: number
    meetingId?: string
    source?: string
    transcript?: string
}

// Discriminated union on `action` — matches actual API response
interface IToggleCommand extends IBaseCommand {
    action: 'toggle'
    value: boolean
}

interface ISetValueCommand extends IBaseCommand {
    action: 'setValue'
    value: number
}

interface IIncreaseValueCommand extends IBaseCommand {
    action: 'increaseValue'
    value: number
}

interface IDecreaseValueCommand extends IBaseCommand {
    action: 'decreaseValue'
    value: number
}

type IVoiceCommand = IToggleCommand | ISetValueCommand | IIncreaseValueCommand | IDecreaseValueCommand

interface IParseVoiceRes {
    recognized: boolean
    transcript?: string
    command?: IVoiceCommand
    confidence?: number
    matchedText?: string
    reason?: string
}

const path = {
    parseVoiceCommand: "/VoiceCommand/ParseVoiceCommand",
};

const parseVoiceCommand = async (data: IParseVoiceCommand) => {
    return await rootApi<IParseVoiceRes[]>(
        {
            url: path.parseVoiceCommand,
            method: "post",
            data: data,
        }
    )
};

export type { IVoiceCommand, IDeviceType };
export {
    parseVoiceCommand,
};

