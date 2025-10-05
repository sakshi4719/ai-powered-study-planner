from typing import List, Dict
import re

class ContentIdentifier:
    def __init__(self, documents: List[str]):
        self.documents = documents

    def identify_key_concepts(self) -> Dict[str, List[str]]:
        key_concepts = {}
        for doc in self.documents:
            concepts = self.extract_concepts(doc)
            key_concepts[doc] = concepts
        return key_concepts

    def extract_concepts(self, document: str) -> List[str]:
        # Simple heuristic to identify key concepts based on frequency of terms
        words = re.findall(r'\w+', document.lower())
        frequency = {}
        for word in words:
            frequency[word] = frequency.get(word, 0) + 1
        
        # Sort words by frequency and return the top 10 as key concepts
        sorted_concepts = sorted(frequency.items(), key=lambda item: item[1], reverse=True)
        return [concept[0] for concept in sorted_concepts[:10]]

    def summarize_content(self) -> Dict[str, str]:
        summaries = {}
        for doc in self.documents:
            summary = self.create_summary(doc)
            summaries[doc] = summary
        return summaries

    def create_summary(self, document: str) -> str:
        # Placeholder for a more sophisticated summarization algorithm
        sentences = document.split('. ')
        return '. '.join(sentences[:2]) + '.'  # Return the first two sentences as a summary

# Example usage:
# documents = ["This is a sample document. It contains important information.", "Another document with different content."]
# identifier = ContentIdentifier(documents)
# key_concepts = identifier.identify_key_concepts()
# summaries = identifier.summarize_content()