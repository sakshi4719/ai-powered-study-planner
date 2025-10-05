from typing import List, Dict
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class DocumentRetriever:
    def __init__(self, documents: List[str]):
        self.documents = documents
        self.vectorizer = TfidfVectorizer()
        self.document_vectors = self.vectorizer.fit_transform(documents)

    def retrieve(self, query: str, top_n: int = 5) -> List[Dict[str, float]]:
        query_vector = self.vectorizer.transform([query])
        similarities = cosine_similarity(query_vector, self.document_vectors).flatten()
        top_indices = similarities.argsort()[-top_n:][::-1]
        
        results = []
        for index in top_indices:
            results.append({
                'document': self.documents[index],
                'similarity': similarities[index]
            })
        
        return results

# Example usage:
# documents = ["Document 1 text...", "Document 2 text...", "Document 3 text..."]
# retriever = DocumentRetriever(documents)
# results = retriever.retrieve("query text")
# print(results)