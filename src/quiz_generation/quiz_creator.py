def create_quiz(study_materials):
    quizzes = []
    for material in study_materials:
        questions = generate_questions(material)
        quizzes.append({
            'title': material['title'],
            'questions': questions
        })
    return quizzes

def generate_questions(material):
    # Placeholder for question generation logic
    key_concepts = identify_key_concepts(material)
    questions = []
    for concept in key_concepts:
        questions.append(f"What is {concept}?")
    return questions

def identify_key_concepts(material):
    # Placeholder for key concept identification logic
    return ["concept1", "concept2", "concept3"]  # Example concepts

def main():
    # Example usage
    study_materials = [
        {'title': 'Material 1', 'content': '...'},
        {'title': 'Material 2', 'content': '...'}
    ]
    quizzes = create_quiz(study_materials)
    for quiz in quizzes:
        print(f"Quiz for {quiz['title']}:")
        for question in quiz['questions']:
            print(f"- {question}")

if __name__ == "__main__":
    main()