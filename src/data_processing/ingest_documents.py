# import os
# import glob
# from langchain_community.document_loaders import PyPDFLoader, UnstructuredWordDocumentLoader

# def ingest_documents(data_directory):
#     print(f"\n--- Starting Document Ingestion from: {os.path.abspath(data_directory)} ---")
#     documents = {}
    
#     # 1. Process PDF files
#     print("\n[DEBUG] Searching for PDF files...")
#     pdf_files = glob.glob(os.path.join(data_directory, '*.pdf'))
#     if not pdf_files:
#         print("[DEBUG] No PDF files found.")

#     for filepath in pdf_files:
#         print(f"[DEBUG] Found PDF: {os.path.basename(filepath)}")
#         try:
#             loader = PyPDFLoader(filepath)
#             text_content = "\n".join([doc.page_content for doc in loader.load()])
#             documents[os.path.basename(filepath)] = text_content
#             print(f"[SUCCESS] PDF content length: {len(text_content)} characters.")
#         except Exception as e:
#             print(f"[ERROR] Loading PDF {filepath}: {e}")

#     # 2. Process DOCX files
#     print("\n[DEBUG] Searching for DOCX files...")
#     docx_files = glob.glob(os.path.join(data_directory, '*.docx'))
#     if not docx_files:
#         print("[DEBUG] No DOCX files found.")
        
#     for filepath in docx_files:
#         print(f"[DEBUG] Found DOCX: {os.path.basename(filepath)}")
#         try:
#             loader = UnstructuredWordDocumentLoader(filepath)
#             text_content = "\n".join([doc.page_content for doc in loader.load()])
#             documents[os.path.basename(filepath)] = text_content
#             print(f"[SUCCESS] DOCX content length: {len(text_content)} characters.")
#         except Exception as e:
#             print(f"[ERROR] Loading DOCX {filepath}: {e}")

#     # 3. Process TXT files
#     print("\n[DEBUG] Searching for TXT files...")
#     txt_files = glob.glob(os.path.join(data_directory, '*.txt'))
#     if not txt_files:
#         print("[DEBUG] No TXT files found.")

#     for filepath in txt_files:
#         print(f"[DEBUG] Found TXT: {os.path.basename(filepath)}")
#         try:
#             with open(filepath, 'r', encoding='utf-8') as file:
#                 content = file.read()
#                 documents[os.path.basename(filepath)] = content
#                 print(f"[SUCCESS] TXT content length: {len(content)} characters.")
#         except Exception as e:
#             print(f"[ERROR] Loading TXT {filepath}: {e}")

#     print(f"\n--- Ingestion Complete. Total documents loaded: {len(documents)} ---")
#     return documents

# def save_documents(documents, output_directory):
#     if not os.path.exists(output_directory):
#         os.makedirs(output_directory)
#         print(f"\n[DEBUG] Created output directory: {os.path.abspath(output_directory)}")

#     print(f"\n--- Starting Document Saving to: {os.path.abspath(output_directory)} ---")
#     for filename, content in documents.items():
#         output_filepath = os.path.join(output_directory, f"{os.path.splitext(filename)[0]}.txt")
#         try:
#             with open(output_filepath, 'w', encoding='utf-8') as file:
#                 file.write(content)
#             print(f"[SAVED] {filename} (Length: {len(content)} chars) -> {output_filepath}")
#         except Exception as e:
#             print(f"[ERROR] Saving file {filename}: {e}")
#     print("--- Saving Complete ---")

# def main():
#     raw_data_directory = './data/raw'
#     processed_data_directory = './data/processed'

#     documents = ingest_documents(raw_data_directory)
#     # The 'processed_data' file name in your question implies a single file. 
#     # I've modified the save function to save each doc as a separate .txt for clarity.
#     save_documents(documents, processed_data_directory)

# if __name__ == "__main__":
#     main()

import os
import glob
from langchain_community.document_loaders import PyPDFLoader, UnstructuredWordDocumentLoader

def ingest_documents(data_directory):
    documents = {}
    
    # 1. Process PDF files
    for filepath in glob.glob(os.path.join(data_directory, '*.pdf')):
        try:
            # PyPDFLoader handles PDF text extraction
            loader = PyPDFLoader(filepath)
            # The loader returns a list of 'Document' objects (one per page)
            # We join the page content for simplicity in this example
            text_content = "\n".join([doc.page_content for doc in loader.load()])
            documents[os.path.basename(filepath)] = text_content
        except Exception as e:
            print(f"Error loading PDF {filepath}: {e}")

    # 2. Process DOCX files
    for filepath in glob.glob(os.path.join(data_directory, '*.docx')):
        try:
            # UnstructuredWordDocumentLoader handles DOCX text extraction
            loader = UnstructuredWordDocumentLoader(filepath)
            # The loader returns a list of 'Document' objects
            text_content = "\n".join([doc.page_content for doc in loader.load()])
            documents[os.path.basename(filepath)] = text_content
        except Exception as e:
            print(f"Error loading DOCX {filepath}: {e}")

    # 3. Process TXT files (using original simple logic)
    for filepath in glob.glob(os.path.join(data_directory, '*.txt')):
        try:
            with open(filepath, 'r', encoding='utf-8') as file:
                content = file.read()
                documents[os.path.basename(filepath)] = content
        except Exception as e:
            print(f"Error loading TXT {filepath}: {e}")

    return documents

def save_documents(documents, output_directory):
    for filename, content in documents.items():
        with open(os.path.join(output_directory, filename), 'w', encoding='utf-8') as file:
            file.write(content)


def main():
    raw_data_directory = '../../data/raw'
    processed_data_directory = '../data/processed'
    documents = ingest_documents(raw_data_directory)
    save_documents(documents, processed_data_directory)


if __name__ == "__main__":
    main() 