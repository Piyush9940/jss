import os
import pypdf
import pypdf.filters
import pypdf.generic._data_structures

# --- FORCE PATCHING PYPDF INTERNAL LIMITS ---
# We use a massive 1GB limit to ensure Harrison's doesn't crash it
MEGA_LIMIT = 1_000_000_000 

pypdf.filters.ZLIB_MAX_OUTPUT_LENGTH = MEGA_LIMIT
pypdf.filters.LZW_MAX_OUTPUT_LENGTH = MEGA_LIMIT
pypdf.generic._data_structures.STREAM_MAX_OUTPUT_LENGTH = MEGA_LIMIT
# --------------------------------------------

from tqdm import tqdm
from langchain_community.document_loaders import PyPDFLoader, DirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings

# CONFIG (Optimized for Harrison's)
FOLDER_PATH = "ai-nurse-service/data/medical_docs"
CHROMA_PATH = "vector_storage"
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150
BATCH_SIZE = 50 

def ingest_mega_dataset():
    if not os.path.exists(FOLDER_PATH):
        print(f"❌ Folder '{FOLDER_PATH}' not found.")
        return

    print("🤖 Loading Embedding Model...")
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

    # We use silent_errors=True so Harrison's doesn't stop the whole process if 1 page is bad
    loader = DirectoryLoader(
        FOLDER_PATH, 
        glob="**/*.pdf", 
        loader_cls=PyPDFLoader,
        recursive=True,
        silent_errors=True 
    )

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP
    )

    vector_db = Chroma(
        persist_directory=CHROMA_PATH, 
        embedding_function=embeddings
    )

    print(f"🚀 Processing: {FOLDER_PATH}")
    
    doc_iterator = loader.lazy_load()
    
    with tqdm(desc="Processing Medical Library", unit=" pages") as pbar:
        current_batch = []
        for doc in doc_iterator:
            try:
                # Add check to see if doc has content
                if not doc.page_content.strip():
                    continue

                page_chunks = text_splitter.split_documents([doc])
                current_batch.extend(page_chunks)
                
                if len(current_batch) >= BATCH_SIZE:
                    vector_db.add_documents(current_batch)
                    pbar.update(len(current_batch))
                    current_batch = []
            except Exception:
                # If a page in Harrison's is too complex, we skip JUST that page
                continue
        
        if current_batch:
            vector_db.add_documents(current_batch)
            pbar.update(len(current_batch))

    print(f"\n✅ Success! Dataset indexed in {CHROMA_PATH}")

if __name__ == "__main__":
    ingest_mega_dataset()