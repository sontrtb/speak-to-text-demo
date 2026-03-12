async function downloadFile(id: string, fileName: string) {
  const url = `${import.meta.env.VITE_API_URL}/File/Download/${id}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`❌ Lỗi khi tải: ${response.statusText}`);
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);

  // Tạo thẻ <a> để trigger download
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Giải phóng bộ nhớ
  URL.revokeObjectURL(blobUrl);

  console.log("⭐ File đã được tải xuống!");
}

export default downloadFile;