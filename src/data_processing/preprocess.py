import os
import glob # Used for finding all files with a pattern
from langchain_community.docstore.document import Document
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma

# --- Configuration ---
# Run from (venv) sakshi@mintpad:~/Documents/ly/rag-study-assistant/src/data_processing$ 
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2" 
PERSIST_DIR = '../../data/indices'
COLLECTION_NAME = "my_open_source_data"

# Path to the directory containing your processed text files
# Assuming this script is run from 'rag-study-assistant/' (the project root)
PROCESSED_DATA_DIR = '../../data/processed'

# --- New Function: Load All Text Files ---
def load_processed_text(directory_path: str) -> str:
    """
    Reads all .txt files from the specified directory and concatenates their content
    into a single string, separated by two newlines for chunking safety.
    """
    print(f"Loading content from all .txt files in: {os.path.abspath(directory_path)}")
    all_text_content = []
    
    # Use glob to find all files ending in .txt
    for filepath in glob.glob(os.path.join(directory_path, '*.txt')):
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
                # Use a strong separator (like two newlines) to help the text splitter
                # treat content from different files as distinct blocks.
                all_text_content.append(content)
                print(f"  - Loaded file: {os.path.basename(filepath)} ({len(content)} chars)")
        except Exception as e:
            print(f"  [ERROR] Could not read file {filepath}: {e}")
            
    # Join all content chunks with a strong separator
    raw_text = "\n\n".join(all_text_content)
    print(f"\nTotal raw text length for processing: {len(raw_text)} characters.")
    return raw_text

# --- Ingestion Pipeline ---

# Step 0: Get the Raw Text from the files
RAW_TEXT = load_processed_text(PROCESSED_DATA_DIR)

if not RAW_TEXT.strip():
    print("FATAL ERROR: No text content found in the processed data directory. Aborting ingestion.")
else:
    # Step 1: Create a LangChain Document
    # We include the directory name as the source metadata
    document = Document(page_content=RAW_TEXT, metadata={"source": PROCESSED_DATA_DIR})
    documents = [document]

    print("\nStarting text ingestion process...")

    # Step 2: Split Text into Chunks
    print("Splitting text into manageable chunks...")
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=400,
        chunk_overlap=50,
        separators=["\n\n", "\n", " ", ""]
    )
    chunks = text_splitter.split_documents(documents)
    print(f"Total chunks created: {len(chunks)}")

    # Step 3: Initialize Open-Source Embeddings Model
    print(f"Loading open-source embedding model: {EMBEDDING_MODEL_NAME}...")
    embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME)

    # Step 4: Create and Persist Chroma Vector Store
    print(f"Embedding chunks and persisting ChromaDB at {PERSIST_DIR}...")

    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=PERSIST_DIR,
        collection_name=COLLECTION_NAME
    )

    vectorstore.persist() 

    print("\n🎉 Text ingestion complete! The vector store is ready for RAG.")
    print(f"Data saved to: {os.path.abspath(PERSIST_DIR)}")