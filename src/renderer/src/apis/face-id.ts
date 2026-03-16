import type { IUserStore } from "@/stores/useUserStore";
import rootApi from "./root-api";

const path = {
    registerFaceImage: "/Account/RegisterFaceImage",
    loginFaceImage: "/Auth/LoginFaceImage",
    deleteFaceImage: "/Account/DeleteFaceImage"
};

const registerFaceImage = async (body: { File: File, UserId: string }) => {
    const formData = new FormData()

    formData.append("File", body.File)
    formData.append("UserId", body.UserId)

    return await rootApi<unknown>(
        {
            url: path.registerFaceImage,
            method: "post",
            data: formData
        },
        {
            isFile: true
        }
    );
};

const loginFaceImage = async (File: File) => {
    const formData = new FormData()

    formData.append("File", File)

    return await rootApi<IUserStore>(
        {
            url: path.loginFaceImage,
            method: "post",
            data: formData
        },
        {
            isFile: true,
            withToastError: false
        }
    );
};

const deleteFaceImage = async (UserId: string) => {

    return await rootApi<unknown>(
        {
            url: path.deleteFaceImage,
            method: "delete",
            params: {
                UserId: UserId
            }
        },
    );
};

export {
    registerFaceImage,
    loginFaceImage,
    deleteFaceImage
};

