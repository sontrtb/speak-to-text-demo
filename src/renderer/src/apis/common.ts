import rootApi from "./root-api";

export interface ITitle {
    code: string;
    name: string
}

const path = {
  getAllTitle: "/Title/GetAll"
};

const getAllTitle = async () => {
  return await rootApi<ITitle[]>(
    {
      url: path.getAllTitle,
      method: "get",
    },
  );
};

export {
    getAllTitle,
};

