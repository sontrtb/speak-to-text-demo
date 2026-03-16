import rootApi from "./root-api";

const path = {
    exportSummaryMeeting: "/File/ExportSummaryMeeting/",
    thongBaoKetLuan: "/File/GenerateThongBaoKetLuan/",
    generatePhieuGiaoViec: "/File/GeneratePhieuGiaoViec/",
    generateBienBanLamViec: "/File/GenerateBienBanLamViec/"
};


const exportSummaryMeeting = async (idMeeing: string) => {
    return await rootApi<unknown>(
        {
            url: path.exportSummaryMeeting + idMeeing,
            method: "get",
        },
    );
};

const thongBaoKetLuan = async (idMeeing: string) => {
    return await rootApi<unknown>(
        {
            url: path.thongBaoKetLuan + idMeeing,
            method: "get",
        },
    );
};

const generatePhieuGiaoViec = async (idMeeing: string) => {
    return await rootApi<unknown>(
        {
            url: path.generatePhieuGiaoViec + idMeeing,
            method: "get",
        },
    );
};

const generateBienBanLamViec = async (idMeeing: string) => {
    return await rootApi<unknown>(
        {
            url: path.generateBienBanLamViec + idMeeing,
            method: "get",
        },
    );
};

export {
    exportSummaryMeeting,
    thongBaoKetLuan,
    generatePhieuGiaoViec,
    generateBienBanLamViec
}