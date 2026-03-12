import type { ICreateVoteForm } from "@/pages/metting-room/validation";
import rootApi from "./root-api";
import type { IFile } from "./file";

export enum EStatusVote {
  notYet = 0,
  inProgress = 1,
  done = 2
}

export enum EAnswer {
  approved = 0,
  not_approved = 1,
  voiceless = 2,
}

export interface IMeetingVote {
  id: string;
  meetingId: string;
  name: string;
  notes?: string;
  time: number;
  status: EStatusVote;
  updateDate?: Date;
  files?: IFile[];
  results?: {
    answer: EAnswer,
    username: string;
  }[]
}

export interface IMeetingAnswerVoteBody {
  voteId: string;
  userName: string;
  answer: EAnswer
}

const path = {
  meetingVote: "/Meeting/GetMeetingVote/",
  createMeetingVote: "/Meeting/CreateMeetingVote",
  endVote: "/Meeting/EndVoting",
  startVote: "/Meeting/StartVoting",
  meetingAnswerVote: "/Meeting/AnswerVote",
  getDetailVote: "/Meeting/GetDetailVote/",
};

const meetingVote = async (id: string) => {
  return await rootApi<IMeetingVote[]>(
    {
      url: path.meetingVote + id,
      method: "get",
    },
  );
};

const createMeetingVote = async (body: ICreateVoteForm) => {
  return await rootApi<IMeetingVote>(
    {
      url: path.createMeetingVote,
      method: "post",
      data: body
    },
  );
};

const endMeetingVote = async (body: IMeetingVote) => {
  return await rootApi<unknown>(
    {
      url: path.endVote,
      method: "post",
      data: body
    },
  );
};

const startMeetingVote = async (body: IMeetingVote) => {
  return await rootApi<unknown>(
    {
      url: path.startVote,
      method: "post",
      data: body
    },
  );
};

const meetingAnswerVote = async (body: IMeetingAnswerVoteBody) => {
  return await rootApi<unknown>(
    {
      url: path.meetingAnswerVote,
      method: "post",
      data: body
    },
  );
};

const getDetailVote = async (idVote: string) => {
    return await rootApi<IMeetingVote>(
        {
            url: path.getDetailVote + idVote,
            method: "get",
        },
    );
};

export {
  meetingVote,
  createMeetingVote,
  endMeetingVote,
  startMeetingVote,
  meetingAnswerVote,
  getDetailVote
};

