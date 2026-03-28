import axios from "axios";

const API = "https://docuchat-app-production.up.railway.app";  // Flask backend

// Upload file
export async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await axios.post(`${API}/upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

// Ask a question
export async function askQuestion(query) {
  const res = await axios.post(`${API}/chat`, { query });
  return res.data.answer;
}
