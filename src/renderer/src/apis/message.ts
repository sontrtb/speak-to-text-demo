import rootApi from "./root-api";

export interface IMessage {
  id: string;
  createDate: Date;
  messageText: string;
  senderUserId: string;
  user?: {
    fullName?: string;
    userName?: string;
    avatarFileId?: string;
  };
}

export interface IListMessageParams {
  meetingId: string;
  senderUserId: string;
  receiverUserId: string;
}

export interface ISendMessageBody {
  meetingId: string;
  messageText: string;
  receiverUserId: string;
  senderUserId: string;
}

const path = {
  listMessage: "/Meeting/GetListMessage",
  sendMessage: "/Meeting/SendMessage"
};

const listMessage = async (params: IListMessageParams) => {
  return await rootApi<IMessage[]>(
    {
      url: path.listMessage ,
      method: "post",
      data: params
    },
  );
};

const sendMessage = async (body: ISendMessageBody) => {
  return await rootApi<unknown>(
    {
      url: path.sendMessage,
      method: "post",
      data: body
    },
  );
};

export {
  listMessage,
  sendMessage
};

