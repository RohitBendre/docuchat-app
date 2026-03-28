import React from "react";
import FileUpload from "./components/FileUpload";
import ChatBox from "./components/ChatBox";

function App() {
  return (
    <div
      style={{
        display: "flex",
        height: "100vh", // full viewport height
        width: "100vw",  // full viewport width
        backgroundColor: "#000", // page black background
        color: "#fff", 
      }}
    >
      {/* Left side - File Upload */}
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",   // full height
          backgroundColor: "#fff", // white card
          color: "#000",
        }}
      >
        <div style={{ width: "80%", textAlign: "center" }}>
          <h2>Upload Your Document</h2>
          <FileUpload />
        </div>
      </div>

      {/* Right side - Chat */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end", 
          height: "94.5%",  // full height
          backgroundColor: "#1e1e1e", 
          color: "#fff",
          padding: "20px",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Ask a Question</h2>
        <ChatBox />
      </div>
    </div>
  );
}

export default App;
