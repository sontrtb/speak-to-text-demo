import type { ILoginForm } from "@/pages/sign-in/validation";
import rootApi from "./root-api";
import type { IUserStore } from "@/stores/useUserStore";

export enum EManagerMeeting {
  CREATE_MEETING = 'R5.1',
  EDIT = 'R5.2',
  QUICK_MEETING = 'R5.3',
  MEETING = 'R5.4',
  GO_TO_ADMIN = 'R5.5',
}


export interface IUserAccessData {
  username: string;
  password: string;
}

export interface IDataJoinAsGuest {
  name: string,
  meetingId: string
}

const path = {
  login: "/Auth/Login",
  joinAsGuest: "/Auth/JoinAsGuest",
  getRightOfUser: "/Right/GetRightOfUser"
};

const login = async (data: ILoginForm) => {
  return await rootApi<IUserStore>(
    {
      url: path.login,
      method: "post",
      data,
    },
    { withToken: false },
  );
};

const joinAsGuest = async (data: IDataJoinAsGuest) => {
  return await rootApi<IUserStore>(
    {
      url: path.joinAsGuest,
      method: "post",
      data,
    },
    { withToken: false },
  );
};

const getRightOfUser = async (userName: string) => {
  return await rootApi<EManagerMeeting[]>(
    {
      url: path.getRightOfUser,
      method: "get",
      params: {userName}
    },
  );
};

export {
  login,
  joinAsGuest,
  getRightOfUser
};

