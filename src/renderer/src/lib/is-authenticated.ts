import { useUserStore } from "@/stores/useUserStore";

function isAuthenticated() {
    const user = useUserStore.getState().user;
    return !!user?.accessToken
}

export default isAuthenticated