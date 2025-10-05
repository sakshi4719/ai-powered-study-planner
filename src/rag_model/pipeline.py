from rag_model.retriever import DocumentRetriever
from rag_model.generator import ResponseGenerator

class RAGPipeline:
    def __init__(self, retriever: DocumentRetriever, generator: ResponseGenerator):
        self.retriever = retriever
        self.generator = generator

    def run(self, query: str):
        retrieved_docs = self.retriever.retrieve(query)
        response = self.generator.generate(retrieved_docs)
        return response

# Example usage
if __name__ == "__main__":
    retriever = DocumentRetriever()
    generator = ResponseGenerator()
    pipeline = RAGPipeline(retriever, generator)

    user_query = "What are the key topics in the syllabus?"
    result = pipeline.run(user_query)
    print(result)