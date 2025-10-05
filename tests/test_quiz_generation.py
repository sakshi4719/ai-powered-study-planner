import unittest
from src.quiz_generation.quiz_creator import create_quiz

class TestQuizGeneration(unittest.TestCase):

    def test_create_quiz_with_valid_input(self):
        study_materials = [
            "Python is a programming language.",
            "Functions are reusable pieces of code.",
            "Variables store data values."
        ]
        expected_quiz = [
            "What is Python?",
            "What are functions?",
            "What do variables do?"
        ]
        quiz = create_quiz(study_materials)
        self.assertEqual(quiz, expected_quiz)

    def test_create_quiz_with_empty_input(self):
        study_materials = []
        expected_quiz = []
        quiz = create_quiz(study_materials)
        self.assertEqual(quiz, expected_quiz)

    def test_create_quiz_with_invalid_input(self):
        study_materials = None
        with self.assertRaises(TypeError):
            create_quiz(study_materials)

if __name__ == '__main__':
    unittest.main()