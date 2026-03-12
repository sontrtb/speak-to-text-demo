import { toast } from "react-toastify";

function errorToast(mess: string) {
    toast.error(mess);
}

function successToast(mess: string) {
    toast.success(mess);
}

function warningToast(mess: string) {
    toast.warning(mess);
}

function inforToast(mess: string) {
    toast.info(mess);
}

export {
    errorToast,
    successToast,
    warningToast,
    inforToast
};