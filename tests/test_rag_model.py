import unittest
from src.rag_model.retriever import Retriever
from src.rag_model.generator import Generator

class TestRAGModel(unittest.TestCase):

    def setUp(self):
        self.retriever = Retriever()
        self.generator = Generator()

    def test_retriever(self):
        query = "What are the key concepts in machine learning?"
        results = self.retriever.retrieve(query)
        self.assertIsInstance(results, list)
        self.assertGreater(len(results), 0)

    def test_generator(self):
        documents = ["Document 1 content", "Document 2 content"]
        quiz = self.generator.generate_quiz(documents)
        self.assertIsInstance(quiz, dict)
        self.assertIn("questions", quiz)
        self.assertGreater(len(quiz["questions"]), 0)

if __name__ == '__main__':
    unittest.main()