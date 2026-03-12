import rootApi from "./root-api";

export interface IDocument {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  extention: string;
  icon: string;
  type: number;
  refrenceFileId: string;
  isBienBan: boolean | null;
  createDate: string;
  orderNumber: number | null;
  voiceToText: string | null;
  isActive: boolean;
  currentPage: number;
  pageSize: number;
  keyWord: string | null;
  isPaging: boolean;
}

export enum EType {
    shared = 0,
    individual = 1
}

export interface IUploadDocBody {
    files: File;
    refrenceFileId: string;
    meetingId: string;
    type: EType
}

const path = {
  uploadDocInMeet: "/File/UploadAndSaveInMeeting",
  getDocsInMeet: "/Meeting/GetListFilesCommon/"
};

const uploadDocInMeet = async (data: IUploadDocBody) => {
    const formData = new FormData()
    formData.append("files", data.files)
    formData.append("meetingId", data.meetingId)
    formData.append("refrenceFileId", data.refrenceFileId)
    formData.append("type", data.type.toString())
  return await rootApi<IDocument>(
    {
      url: path.uploadDocInMeet,
      method: "post",
      data,
    },
    {
        isFile: true
    }
  );
};

const getDocsInMeet = async (id: string) => {
  return await rootApi<IDocument[]>(
    {
      url: path.getDocsInMeet + id,
      method: "get",
    },
  );
};

export {
    getDocsInMeet,
    uploadDocInMeet
};

