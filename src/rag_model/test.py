import chromadb
import os

# Set the path to your indexed data
PERSIST_DIR = "./data/chroma_index"

# 1. Initialize the Persistent Client
try:
    client = chromadb.PersistentClient(path=PERSIST_DIR)
    
    # 2. List all collections. This is the official Chroma method.
    collection_list = client.list_collections()

    if collection_list:
        print("--- ChromaDB Collection Check ---")
        print(f"Path: {os.path.abspath(PERSIST_DIR)}")
        print(f"Total Collections Found: {len(collection_list)}")
        print("\n✅ Found Collection Names:")
        for col in collection_list:
            # Print the name and count to confirm contents
            print(f"   - Name: **{col.name}** (Documents: {col.count()})")

    else:
        print("❌ ERROR: No collections were found in the specified directory.")
        
except Exception as e:
    print(f"🚨 FATAL ERROR: Could not access the database at {PERSIST_DIR}.")
    print(f"Error: {e}")
    