import type { IProfileForm } from "@/pages/settings/profile/validation";
import rootApi from "./root-api";
import type { IChangePasswordForm } from "@/pages/settings/change-password/validation";
import type { IAccountUser } from "@/stores/useUserStore";

const path = {
  sendMessage: "/Account/Update",
  accountDetail: "/Account/Detail/"
};

const updateProfile = async (body: IProfileForm) => {
  return await rootApi<unknown>(
    {
      url: path.sendMessage,
      method: "put",
      data: body
    },
  );
};

const changePassword = async (body: IChangePasswordForm) => {
  return await rootApi<unknown>(
    {
      url: path.sendMessage,
      method: "post",
      data: body
    },
  );
};

const accountDetail = async (userName: string) => {
  return await rootApi<IAccountUser>(
    {
      url: path.accountDetail + userName,
      method: "get",
    },
  );
};

export {
  updateProfile,
  changePassword,
  accountDetail
};

