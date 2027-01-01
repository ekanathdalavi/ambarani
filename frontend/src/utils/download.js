import api from "../services/api";

// Downloads a file from the API with the admin's login, then saves it
export async function downloadFile(path, params, filename) {
  try {
    const res = await api.get(path, { params, responseType: "blob" });
    const url = URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (err) {
    // For a file download the error message arrives as a Blob
    if (err.response?.data instanceof Blob) {
      try {
        err.userMessage = JSON.parse(await err.response.data.text()).message || err.userMessage;
      } catch {
        // keep the default message
      }
    }
    throw err;
  }
}