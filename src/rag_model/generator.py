from transformers import pipeline

class RAGGenerator:
    def __init__(self, model_name="facebook/rag-token-nq"):
        self.generator = pipeline("text2text-generation", model=model_name)

    def generate_response(self, context, question):
        input_text = f"Context: {context} Question: {question}"
        response = self.generator(input_text, max_length=150, num_return_sequences=1)
        return response[0]['generated_text']

    def generate_quiz(self, context):
        input_text = f"Generate a quiz based on the following content: {context}"
        quiz = self.generator(input_text, max_length=150, num_return_sequences=1)
        return quiz[0]['generated_text']