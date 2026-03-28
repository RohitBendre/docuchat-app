import { useState } from "react";
import { Button, Typography } from "@mui/material";
import { uploadFile } from "../api";

export default function FileUpload() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  const handleUpload = async () => {
    if (!file) return;
    setStatus("Uploading...");
    try {
      const res = await uploadFile(file);
      setStatus(res.message);
    } catch (err) {
      setStatus("Upload failed ❌");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "20px",
        padding: "20px",
        border: "2px dashed #007bff",
        borderRadius: "15px",
        backgroundColor: "#f9f9f9",
        width: "100%",
      }}
    >
      <Typography variant="h6" style={{ textAlign: "center", color: "#007bff" }}>
        Upload your document
      </Typography>
      <Typography variant="body2" style={{ textAlign: "center", color: "#555" }}>
        Select a text file (.txt) to upload. You can then ask questions about it.
      </Typography>

      <input
        type="file"
        accept=".txt"
        onChange={(e) => setFile(e.target.files[0])}
        style={{
          marginTop: "10px",
          padding: "5px",
        }}
      />

      {file && (
        <Typography variant="body2" style={{ color: "#333" }}>
          Selected file: <strong>{file.name}</strong>
        </Typography>
      )}

      <Button
        variant="contained"
        onClick={handleUpload}
        style={{
          backgroundColor: "#007bff",
          color: "#fff",
          borderRadius: "10px",
          padding: "10px 30px",
          fontWeight: "bold",
          marginTop: "10px",
        }}
      >
        Upload
      </Button>

      {status && (
        <Typography
          variant="body2"
          style={{
            marginTop: "10px",
            color: status.includes("failed") ? "red" : "green",
            fontWeight: "bold",
          }}
        >
          {status}
        </Typography>
      )}
    </div>
  );
}
