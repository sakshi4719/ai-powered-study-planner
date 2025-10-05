import os
import glob

def ingest_documents(data_directory):
    documents = {}
    file_types = ['*.pdf', '*.docx', '*.txt']  # Add more file types as needed

    for file_type in file_types:
        for filepath in glob.glob(os.path.join(data_directory, file_type)):
            with open(filepath, 'r', encoding='utf-8') as file:
                content = file.read()
                documents[os.path.basename(filepath)] = content

    return documents

def save_documents(documents, output_directory):
    if not os.path.exists(output_directory):
        os.makedirs(output_directory)

    for filename, content in documents.items():
        with open(os.path.join(output_directory, filename), 'w', encoding='utf-8') as file:
            file.write(content)

def main():
    raw_data_directory = '../data/raw'  # Adjust path as necessary
    processed_data_directory = '../data/processed'

    documents = ingest_documents(raw_data_directory)
    save_documents(documents, processed_data_directory)

if __name__ == "__main__":
    main()