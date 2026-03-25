import rootApi from "./root-api";

export interface IMeeting {
    id: string;
    name: string;
    roomId: string | null;
    expectedStartTime: string; // ISO date string
    startDate?: string;
    endDate?: string | null;
    meetContent: string | null;
    status: number;
    notes: string | null;
    refrenceFileId: string;
    files: any[] | null;
    personal: IMeetingPerson[];
    votes: any[];
    roomLayouts: any[] | null;
    isActive: boolean;
}

export interface IMeetingPerson {
    id: string;
    avatarFileId: string;
    meetingId: string;
    userName: string;
    fullName: string;
    password: string;
    phone: string;
    email: string;
    address: string;
    orgId: string;
    titleCode: string | null;
    faceId: string;
    refrenceFileId: string;
    type: number;
    isChuTri: boolean;
    isThuKy: boolean | null;
    isParticipateInVoting: boolean | null;
    isJoined: boolean;
    joinTime: string; // ISO date string
    title: string | null;
    isActive: boolean;
    createBy: string;
    updateBy: string;
    createDate: string; // ISO date string
    updateDate: string; // ISO date string
}

export interface IListMeeting {
    data?: IMeeting[],
    dates: string[]
}

export interface IListMeetingParams {
    expectedStartTime?: string;
    StartDate?: string;
    EndDate?: string;
    status?: number;
}

export enum ESyncParticipantStateAction {
    audio = "audio",
    video = "video"
}

export interface ISyncParticipantState {
    meetingId: string;
    username: string;
    action: ESyncParticipantStateAction,
    value: boolean
}

export interface IBroadcastTranscription {
    meetingId: string;
    username: string,
    text: string,
    isFinal: boolean
}

type TreeBuildType = "USER" | "ORG";

export interface IUserMeeting {
  id: string;
  pId: string;
  meetingId: string | null;

  avatarFileId?: string;

  expanded: boolean;

  userName: string;
  fullName?: string;
  password: string;

  phone: string;
  email: string;
  address: string;

  orgId: TreeBuildType;
  titleCode: string;

  faceId: string;
  refrenceFileId: string;

  type: number;

  isChuTri: boolean | null;
  isThuKy: boolean | null;
  isThanhVien: boolean | null;
  isParticipateInVoting: boolean | null;

  typeBuildTree: string;

  isJoined: boolean | null;
  joinTime: string | null;

  isActive: boolean;

  title?: {
    name?: string
  }
}

export type ITreeOrgAndUser = IUserMeeting;

export interface IToggleAllMedia {
    action: ESyncParticipantStateAction;
    meetingId: string;
    value: boolean
}

export enum ETypeFilesCommon {
    AUDIO = 1,
    VIDEO = 2,
    DOC = 3
}

export interface IFilesCommon {
  id: string;
  fileName: string;
  extention: string;
  mimeType: string;
  fileSize: number;
  icon: string;

  createDate: string;

  isActive: boolean;
  isBienBan: boolean;

  type: ETypeFilesCommon;
  orderNumber: number;

  refrenceFileId: string | null;

  voiceToText: string | null;

  keyWord: string | null;
}

const path = {
    listMeeting: "/Meeting/SearchMeetingInfo",
    detailMeeting: "/Meeting/GetInfoMeeting/",
    startQuickMeeting: "/Meeting/StartQuickMeeting",
    startMeeting: "/Meeting/StartMeeting",
    endMeeting: "/Meeting/EndMeeting",
    raiseHand: "/Meeting/RaiseHand",
    syncParticipantState: "/Meeting/SyncParticipantState",
    broadcastTranscription: "/Meeting/BroadcastTranscription",
    buildTreeOrgAndUser: "/Meeting/BuildTreeOrgAndUser",
    getPersonalMeeting: "Meeting/GetPersonalMeeting/",
    startRecording: "/Meeting/StartRecording",
    stopRecording: "/Meeting/EndRecording",
    controlParticipantState: "/Meeting/ControlParticipant",
    toggleAllMedia: "/Meeting/ToggleAllMedia",
    kickParticipant: "/Meeting/KickParticipant",
    getListFilesCommon: "/Meeting/GetListFilesCommon/",
    saveVoiceToText: "/Meeting/SaveVoiceToText",
    getOnlineUsers: "/SignalR/GetOnlineUsers"
};

const listMeeting = async (params: IListMeetingParams) => {
    return await rootApi<IListMeeting>(
        {
            url: path.listMeeting,
            method: "get",
            params,
        },
    );
};

const detailMeeting = async (id: string) => {
    return await rootApi<IMeeting>(
        {
            url: path.detailMeeting + id,
            method: "get",
        },
    );
};

const startQuickMeeting = async (name: string) => {
    return await rootApi<string>(
        {
            url: path.startQuickMeeting,
            method: "get",
            params: { name }
        },
    );
};

const startMeeting = async (id: string) => {
    return await rootApi<unknown>(
        {
            url: path.startMeeting,
            method: "post",
            data: { meetingId: id }
        },
    );
};

const endMeeting = async (id: string) => {
    return await rootApi<unknown>(
        {
            url: path.endMeeting,
            method: "post",
            data: { meetingId: id }
        },
    );
};

const raiseHand = async (data: { username: string, meetingId: string }) => {
    return await rootApi<unknown>(
        {
            url: path.raiseHand,
            method: "post",
            data: data
        },
    );
};

const syncParticipantState = async (data: ISyncParticipantState) => {
    return await rootApi<unknown>(
        {
            url: path.syncParticipantState,
            method: "post",
            data: data
        },
    );
};

const broadcastTranscription = async (data: IBroadcastTranscription) => {
    return await rootApi<unknown>(
        {
            url: path.broadcastTranscription,
            method: "post",
            data: data
        },
    );
};

const buildTreeOrgAndUser = async () => {
    return await rootApi<IUserMeeting[]>(
        {
            url: path.buildTreeOrgAndUser,
            method: "get",
        },
    );
};

const getPersonalMeeting = async (idMeeting: string) => {
    return await rootApi<IUserMeeting[]>(
        {
            url: path.getPersonalMeeting + idMeeting,
            method: "get",
        },
    );
};

const startRecording = async (meetingId: string) => {
    return await rootApi<unknown>(
        {
            url: path.startRecording,
            method: "post",
            data: {meetingId: meetingId}
        },
    );
};

const stopRecording = async (meetingId: string) => {
    return await rootApi<unknown>(
        {
            url: path.stopRecording,
            method: "post",
            data: {meetingId: meetingId}
        },
    );
};

const controlParticipantState = async (data: ISyncParticipantState) => {
    return await rootApi<unknown>(
        {
            url: path.controlParticipantState,
            method: "post",
            data: data
        },
    );
};

const toggleAllMedia = async (data: IToggleAllMedia) => {
    return await rootApi<unknown>(
        {
            url: path.toggleAllMedia,
            method: "post",
            data: data
        },
    );
};

const kickParticipant = async (data: {meetingId: string, username: string}) => {
    return await rootApi<unknown>(
        {
            url: path.kickParticipant,
            method: "post",
            data: data
        },
    );
};

const getListFilesCommon = async (idMeeting: string) => {
    return await rootApi<IFilesCommon[]>(
        {
            url: path.getListFilesCommon + idMeeting,
            method: "get",
        },
    );
};

const saveVoiceToText = async (data: IFilesCommon) => {
    return await rootApi<unknown>(
        {
            url: path.saveVoiceToText,
            method: "post",
            data: data
        },
    );
};

const getOnlineUsers = async () => {
    return await rootApi<string[]>(
        {
            url: path.getOnlineUsers,
            method: "get",
        },
    );
};

export {
    listMeeting,
    detailMeeting,
    startQuickMeeting,
    startMeeting,
    endMeeting,
    raiseHand,
    syncParticipantState,
    broadcastTranscription,
    buildTreeOrgAndUser,
    getPersonalMeeting,
    startRecording,
    stopRecording,
    controlParticipantState,
    toggleAllMedia,
    kickParticipant,
    getListFilesCommon,
    saveVoiceToText,
    getOnlineUsers
};

