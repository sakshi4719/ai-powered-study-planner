import unittest
from src.content_analysis.content_identifier import identify_important_content

class TestContentAnalysis(unittest.TestCase):

    def setUp(self):
        self.documents = [
            "This is a study material about Python programming.",
            "Past year paper on data structures and algorithms.",
            "Syllabus for the course on machine learning."
        ]

    def test_identify_important_content(self):
        important_content = identify_important_content(self.documents)
        self.assertIsInstance(important_content, list)
        self.assertGreater(len(important_content), 0)
        self.assertIn("Python programming", important_content[0])
        self.assertIn("data structures", important_content[1])
        self.assertIn("machine learning", important_content[2])

if __name__ == '__main__':
    unittest.main()