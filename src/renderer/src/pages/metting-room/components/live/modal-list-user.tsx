import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ListUserControl from "./list-user-control";

interface IModalListUser {
  open: boolean;
  setOpen: (o: boolean) => void;
}

function ModalListUser({ open, setOpen }: IModalListUser) {

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Quản lý thành viên
          </DialogTitle>
        </DialogHeader>

        <ListUserControl isMini={false}/>
      </DialogContent>
    </Dialog>
  );
}

export default ModalListUser;