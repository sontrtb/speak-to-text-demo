import type { ICreateRoomForm } from "@/pages/create-meet/validaton";
import rootApi from "./root-api";
import { IAccountUser } from "@/stores/useUserStore";
import { IMeeting } from "./meeting";


export type TableType = "rectangle" | "round" | "ellipse";

export interface IRoom {
  code: string;
  name: string;
  width: number,
  height: number,
  address: string;
  tableType: TableType;
  chairCount: number,
  wsStreamUrl?: string,
  isActive: boolean,
}

export interface IRoomItem {
  id: string;
  height: number,
  rotation: number,
  style: string;
  type: string;
  width: number;
  x: number;
  y: number;
  roomItemId: string,
  deviceId?: string,
  roomId?: string,
}

export interface IRoomDetail extends IRoom {
  items?: IRoomItem[]
}

export interface ILayoutUser {
  fullName?: string;
  id: string;
  userId: string;
  userName: string;
  roomItemId: string;
  avatarFileId: string;
  title?: {
    name?: string
  }
}

export interface ICurrentRoomSnapshotParams {
  roomCode: string;
  deviceId: string;
  now: Date;
}

export interface ICurrentRoomSnapshotRes {
  hasMeeting?: boolean;
  currentSeat?: {
    participant?: {
      account?: IAccountUser,
      displayName?: string,
      isGuest?: string;
      roleLabel?: string;
    }
  };
  meeting?: IMeeting
}

const path = {
  listRoom: "/Room/search",
  roomDetail: "/Room/detail/",
  createRoom: "/Meeting/CreateMeeting"
};

const listRoom = async () => {
  return await rootApi<{ data: IRoom[] }>(
    {
      url: path.listRoom,
      method: "get",
    },
  );
};

const roomDetail = async (id: string) => {
  return await rootApi<IRoomDetail>(
    {
      url: path.roomDetail + id,
      method: "get",
    },
  );
};

const createRoom = async (data: ICreateRoomForm) => {
  return await rootApi<string>(
    {
      url: path.createRoom,
      method: "post",
      data: data
    },
  );
};

const layoutUser = async (id: string) => {
  return await rootApi<ILayoutUser[]>(
    {
      url: `/Meeting/${id}/layout`,
      method: "get",
    },
  );
};

const currentRoomSnapshot = async (params: ICurrentRoomSnapshotParams) => {
  return await rootApi<ICurrentRoomSnapshotRes>(
    {
      url: '/Meeting/CurrentRoomSnapshot',
      method: "get",
      params: params
    },
  );
};



export {
  listRoom,
  roomDetail,
  createRoom,
  layoutUser,
  currentRoomSnapshot
};

