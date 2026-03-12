import rootApi from "./root-api";

export interface IUploadFileBody {
    files: File;
}

export interface IFile {
    id: string;
    fileName: string;
    fileSize: number;
    icon: string;
}

const path = {
    uploadFile: "/File/Upload"
}

const uploadFile = async (data: IUploadFileBody) => {
    const formData = new FormData()
    formData.append("files", data.files)

  return await rootApi<IFile[]>(
    {
      url: path.uploadFile,
      method: "post",
      data,
    },
    {
        isFile: true
    }
  );
};

export {
    uploadFile
}