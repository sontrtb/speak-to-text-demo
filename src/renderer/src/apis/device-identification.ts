import rootApi from "./root-api";

export interface IAssignDevice {
  roomCode: string,
  roomItemId: string,
  deviceId: string,
  overwrite: boolean
}

const path = {
  assignDevice: "/Room/AssignDevice"
};

const assignDevice = async (data: IAssignDevice) => {
  return await rootApi(
    {
      url: path.assignDevice,
      method: "post",
      data: data,
    },
  );
};

export {
  assignDevice,
};

