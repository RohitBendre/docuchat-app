from flask import Flask, request, jsonify
from flask_cors import CORS
import pymongo
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np
import os

# File parsers
from PyPDF2 import PdfReader
import docx
import pandas as pd

# HuggingFace Text Generation model (for RAG)
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM, pipeline
from dotenv import load_dotenv
load_dotenv()

app = Flask(__name__)
CORS(app)

# -------------------
# Load Models
# -------------------
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')

# RAG generator model (Flan-T5)/
tokenizer = AutoTokenizer.from_pretrained("google/flan-t5-small")
gen_model = AutoModelForSeq2SeqLM.from_pretrained("google/flan-t5-small")
generator = pipeline("text-generation", model=gen_model, tokenizer=tokenizer)

# -------------------
# MongoDB connection
# -------------------

MONGO_URI = os.getenv("MONGO_URI")

print("Mongo URI:", MONGO_URI)

client = pymongo.MongoClient(MONGO_URI)
db = client["docuchat"]
collection = db["documents"]

# -------------------
# Helper: Extract Text from Files
# -------------------
def extract_text(file, filename):
    ext = os.path.splitext(filename)[1].lower()
    text = ""

    try:
        if ext == ".pdf":
            reader = PdfReader(file)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + " "

        elif ext in [".doc", ".docx"]:
            document = docx.Document(file)
            text = " ".join([para.text for para in document.paragraphs])

        elif ext in [".xls", ".xlsx"]:
            df = pd.read_excel(file)
            text = df.to_string(index=False)

        elif ext == ".txt":
            text = file.read().decode("utf-8", errors="ignore")

        else:
            text = file.read().decode("utf-8", errors="ignore")

    except Exception as e:
        text = f"Error reading {filename}: {str(e)}"

    return text.strip()

# -------------------
# Health Check
# -------------------
@app.route("/")
def home():
    return {"status": "Backend is running ✅"}

# -------------------
# Upload File
# -------------------
@app.route("/upload", methods=["POST"])
def upload_file():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file provided"}), 400

    filename = file.filename
    text = extract_text(file, filename)
    if not text:
        return jsonify({"error": "No readable text found"}), 400

    # Remove any old data for same file
    collection.delete_many({"doc_id": filename})

    # Chunk document into ~300-word segments
    words = text.split()
    chunk_size = 150
    overlap = 30
    chunks = []
    for i in range(0, len(words), chunk_size):
        chunk = " ".join(words[i:i+chunk_size])
        if len(chunk.split()) > 20:
            chunks.append(chunk)

    # Compute and store embeddings
    embeddings = embedding_model.encode(chunks).tolist()
    for chunk, emb in zip(chunks, embeddings):
        collection.insert_one({
            "doc_id": filename,
            "text": chunk,
            "embedding": emb
        })

    return {"message": f"✅ '{filename}' uploaded and processed successfully"}

# -------------------
# Chat Endpoint (RAG)
# -------------------
@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    query = data.get("query")
    doc_id = data.get("doc_id")

    # Encode query
    query_vec = embedding_model.encode([query])[0]

    # Retrieve documents
    filter_query = {"doc_id": doc_id} if doc_id else {}
    docs = list(collection.find(filter_query))
    if not docs:
        return {"answer": "No documents found. Please upload a file first."}

    texts = [doc["text"] for doc in docs]
    vectors = np.array([doc["embedding"] for doc in docs]).astype("float32")

    # Similarity search
    index = faiss.IndexFlatL2(vectors.shape[1])
    index.add(vectors)
    D, I = index.search(np.array([query_vec]).astype("float32"), k=3)

    # Combine top chunks as context
    retrieved = [texts[i] for i in I[0]]
    context = " ".join(retrieved)

    # Run RAG generation model
    prompt = (
        f"Answer the following question based only on the context below.\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {query}\n\nAnswer strictly using the context If answer is not in context, say Not found in document Be precise."
    )
    result = generator(prompt, max_length=250, do_sample=False)
    answer = result[0]['generated_text']

    return {"answer": answer.strip()}

# -------------------
# Run App
# -------------------
if __name__ == "__main__":
    app.run(debug=True, port=5000)
