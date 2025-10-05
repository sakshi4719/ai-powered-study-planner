# This file serves as the entry point for the application, coordinating the various components and providing a user interface for interaction.

from data_processing.ingest_documents import ingest_documents
from data_processing.preprocess import preprocess_documents
from data_processing.index_builder import build_index
from rag_model.retriever import retrieve_documents
from rag_model.generator import generate_response
from quiz_generation.quiz_creator import create_quiz
from content_analysis.content_identifier import identify_important_content
from study_schedule.schedule_creator import create_study_schedule

def main():
    # Step 1: Ingest documents
    documents = ingest_documents()
    
    # Step 2: Preprocess documents
    preprocessed_documents = preprocess_documents(documents)
    
    # Step 3: Build index
    index = build_index(preprocessed_documents)
    
    # User interaction loop
    while True:
        user_query = input("Enter your query (or 'exit' to quit): ")
        if user_query.lower() == 'exit':
            break
        
        # Step 4: Retrieve relevant documents
        retrieved_docs = retrieve_documents(user_query, index)
        
        # Step 5: Generate response or quiz
        response_type = input("Do you want a response or a quiz? (response/quiz): ")
        if response_type.lower() == 'quiz':
            quiz = create_quiz(retrieved_docs)
            print("Generated Quiz:")
            print(quiz)
        else:
            response = generate_response(retrieved_docs)
            print("Generated Response:")
            print(response)
        
        # Step 6: Identify important content
        important_content = identify_important_content(retrieved_docs)
        print("Important Content Identified:")
        print(important_content)
        
        # Step 7: Create study schedule
        study_schedule = create_study_schedule(important_content)
        print("Generated Study Schedule:")
        print(study_schedule)

if __name__ == "__main__":
    main()