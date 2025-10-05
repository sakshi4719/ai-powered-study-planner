import unittest
from src.data_processing.ingest_documents import ingest_documents
from src.data_processing.preprocess import preprocess_documents
from src.data_processing.index_builder import build_index

class TestDataProcessing(unittest.TestCase):

    def setUp(self):
        self.documents = [
            "This is a study material.",
            "Past year paper content goes here.",
            "Syllabus details are included in this document."
        ]
        self.preprocessed_docs = []
        self.index = {}

    def test_ingest_documents(self):
        # Test the ingestion of documents
        processed_docs = ingest_documents(self.documents)
        self.assertEqual(len(processed_docs), len(self.documents))

    def test_preprocess_documents(self):
        # Test the preprocessing of documents
        self.preprocessed_docs = preprocess_documents(self.documents)
        self.assertTrue(all(isinstance(doc, str) for doc in self.preprocessed_docs))

    def test_build_index(self):
        # Test the index building
        self.preprocessed_docs = preprocess_documents(self.documents)
        self.index = build_index(self.preprocessed_docs)
        self.assertGreater(len(self.index), 0)

if __name__ == '__main__':
    unittest.main()