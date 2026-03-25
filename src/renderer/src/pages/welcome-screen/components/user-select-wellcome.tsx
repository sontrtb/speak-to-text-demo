import { useUserMeeting } from "@/pages/metting-room/providers/user-metting-provider";
import useUserSelectRoomLayout from "@/stores/use-user-select-room-layout";
import getInitials from "@/lib/get-initials";
import bgSecondScreen from "@/assets/img/bg_second_screen.png";

function UserSelectWellcome() {
  const { members } = useUserMeeting();
  const { userSelectRoomLayout } = useUserSelectRoomLayout();

  const userActive = members.find(
    (user) => user.userName === userSelectRoomLayout?.userName
  );

  return (
    <div
      className="w-full h-full flex items-center justify-around flex-col rounded-xl"
      style={{ backgroundImage: `url(${bgSecondScreen})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <h1
        className="text-3xl font-bold tracking-wide text-white uppercase"
        style={{
          fontFamily: "'Georgia', 'Times New Roman', serif",
        }}
      >
        Nhiệt liệt chào mừng
      </h1>
      <div className="flex flex-col items-center gap-8 px-2">

        {/* Avatar */}
        <div className="relative w-44 h-44 shrink-0">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: "conic-gradient(from 0deg, #f59e0b, #fbbf24, #fde68a, #f59e0b)",
              padding: 3,
              animation: "spin 8s linear infinite",
            }}
          />
          <div className="absolute inset-1.5 rounded-full bg-linear-to-br from-slate-600 to-slate-800 flex items-center justify-center">
            <span className="text-5xl font-bold text-white/90 select-none">
              {getInitials(userActive?.fullName ?? userActive?.userName ?? "")}
            </span>
          </div>
          <img
            src={`${import.meta.env.VITE_API_URL}/File/Image/${userActive?.avatarFileId}`}
            alt="avatar"
            className="absolute inset-1.5 rounded-full object-cover"
            style={{ width: "calc(100% - 12px)", height: "calc(100% - 12px)" }}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>

        {/* Thông tin người dùng */}
        <div className="flex flex-col items-center gap-2 text-center">
          <p
            className="text-4xl font-bold text-white leading-tight"
            style={{
              textShadow: "0 2px 12px rgba(0,0,0,0.5)",
            }}
          >
            Đồng chí:{" "}
            <span className="text-yellow-200">
              {userActive?.fullName ?? userActive?.userName}
            </span>
          </p>
          {userActive?.title?.name && (
            <p
              className="text-2xl font-medium text-white/90 mt-1"
            >
              {userActive.title.name}
            </p>
          )}
        </div>
      </div>

      <div />

      {/* CSS animation cho vòng quay */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default UserSelectWellcome;