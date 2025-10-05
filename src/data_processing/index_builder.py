from typing import List, Dict
import os
import json

class IndexBuilder:
    def __init__(self, processed_data_dir: str):
        self.processed_data_dir = processed_data_dir
        self.index = {}

    def build_index(self) -> None:
        for filename in os.listdir(self.processed_data_dir):
            if filename.endswith('.json'):
                file_path = os.path.join(self.processed_data_dir, filename)
                with open(file_path, 'r') as file:
                    document = json.load(file)
                    self.index_document(document)

    def index_document(self, document: Dict) -> None:
        doc_id = document.get('id')
        content = document.get('content')
        if doc_id and content:
            self.index[doc_id] = content

    def save_index(self, index_file: str) -> None:
        with open(index_file, 'w') as file:
            json.dump(self.index, file)

    def load_index(self, index_file: str) -> None:
        with open(index_file, 'r') as file:
            self.index = json.load(file)