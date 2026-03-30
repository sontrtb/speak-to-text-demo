import { useUserMeeting } from "@/pages/metting-room/providers/user-metting-provider";
import getInitials from "@/lib/get-initials";
import bgSecondScreen from "@/assets/img/bg_second_screen.png";
import useUserSelectWelcomeScreen from "@/stores/use-user-select-welcome-screen";

function UserSelectWellcome() {
  const { members } = useUserMeeting();
  const { userSelectWelcomeScreen } = useUserSelectWelcomeScreen();

  const usersActive = members.filter(
    (user) => {
      return userSelectWelcomeScreen.some(u => u.userName === user.userName)
    }
  );

  const usersCount = usersActive.length;

  const gridClassName =
    usersCount <= 1
      ? "grid grid-cols-1 place-items-center gap-y-6"
      : usersCount === 2
        ? "grid grid-cols-1 place-items-center gap-y-8"
        : usersCount === 3
          ? "grid grid-cols-2 place-items-center gap-x-6 gap-y-8"
          : "grid grid-cols-2 place-items-center gap-x-6 gap-y-8";

  const avatarSizeClassName = usersCount >= 4 ? "w-32 h-32" : "w-44 h-44";
  const initialsTextClassName = usersCount >= 4 ? "text-4xl" : "text-5xl";
  const nameTextClassName = usersCount >= 4 ? "text-3xl" : "text-4xl";
  const titleTextClassName = usersCount >= 4 ? "text-xl" : "text-2xl";

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-start rounded-xl"
      style={{ backgroundImage: `url(${bgSecondScreen})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <h1
        className="text-3xl font-bold tracking-wide text-yellow-200 uppercase pt-4"
        style={{
          fontFamily: "'Georgia', 'Times New Roman', serif",
        }}
      >
        Nhiệt liệt chào mừng
      </h1>

      {
        usersCount > 0 && (
          <div className={`w-full flex-1 overflow-y-auto px-2 py-6 ${gridClassName}`}>
            {usersActive.map((user, index) => {
              const isBottomFullWidth = usersCount === 3 && index === 2;

              return (
                <div
                  key={user.userName}
                  className={`flex flex-col items-center gap-8 ${isBottomFullWidth ? "col-span-2" : ""}`}
                >
            {/* Avatar */}
              <div className={`relative shrink-0 ${avatarSizeClassName}`}>
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: "conic-gradient(from 0deg, #f59e0b, #fbbf24, #fde68a, #f59e0b)",
                  padding: 3,
                  animation: "spin 8s linear infinite",
                }}
              />
              <div className="absolute inset-1.5 rounded-full bg-linear-to-br from-slate-600 to-slate-800 flex items-center justify-center">
                  <span className={`${initialsTextClassName} font-bold text-white/90 select-none`}>
                    {getInitials(user?.fullName ?? user?.userName ?? "")}
                  </span>
              </div>
              <img
                src={`${import.meta.env.VITE_API_URL}/File/Image/${user?.avatarFileId}`}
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
                    className={`${nameTextClassName} font-bold text-yellow-200 leading-tight`}
                    style={{
                      textShadow: "0 2px 12px rgba(0,0,0,0.5)",
                    }}
                  >
                    Đồng chí:{" "}
                    <span>
                      {user?.fullName ?? user?.userName}
                    </span>
                  </p>
                  {user?.title?.name && (
                    <p className={`${titleTextClassName} font-medium text-yellow-200 mt-1`}>
                      {user.title.name}
                    </p>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        )
      }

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