import os
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_community.llms import Ollama
from langchain.prompts import PromptTemplate
from langchain.chains import RetrievalQA

# --- Configuration ---
# 1. Path to your persistent ChromaDB store (as created in step 1)
PERSIST_DIR = "./data/indices"
COLLECTION_NAME = "my_open_source_data"

# 2. Open-source embedding model name (MUST match the model used for ingestion)
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2" 

# 3. Ollama model configuration
OLLAMA_MODEL = "llama3"  # Change this if you pulled a different model (e.g., "mistral")

# --- Step 1: Load Retriever (Vector Store) ---
def setup_retriever():
    """Initializes embeddings and reloads the Chroma vector store."""
    print(f"1. Initializing embeddings: {EMBEDDING_MODEL_NAME}...")
    try:
        # Re-initialize the exact same embedding function
        embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME)
    except Exception as e:
        print(f"Error loading embeddings: {e}")
        print("Ensure 'sentence-transformers' library is installed.")
        return None

    print(f"2. Loading ChromaDB from persistence directory: {PERSIST_DIR}...")
    if not os.path.exists(PERSIST_DIR):
        raise FileNotFoundError(
            f"Error: Vector store not found at '{PERSIST_DIR}'. "
            f"Run the ingestion script first or check the path."
        )

    # Load the persistent Chroma client
    vectorstore = Chroma(
        persist_directory=PERSIST_DIR, 
        embedding_function=embeddings,
        collection_name=COLLECTION_NAME
    )
    
    # Configure the vector store to be used as a retriever (e.g., fetch top 4 results)
    retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
    
    print(f"   -> ChromaDB loaded with a retriever configured for k=4.")
    return retriever

# --- Step 2: Define LLM and Prompt Template ---
def setup_llm_chain(retriever):
    """Sets up the Ollama model and the RAG Prompt."""
    print(f"3. Initializing Ollama LLM with model: {OLLAMA_MODEL}...")
    try:
        # Initialize the Ollama LLM client
        llm = Ollama(model=OLLAMA_MODEL)
    except Exception as e:
        print(f"Error initializing Ollama: {e}")
        print("Ensure the Ollama server is running and the model is pulled.")
        return None

    # Custom Prompt Template for RAG
    RAG_PROMPT_TEMPLATE = """
    You are an expert Q&A assistant. Use the following pieces of retrieved context 
    to answer the question. Your answer must be based *only* on the provided context. 
    If you do not find the answer in the context, clearly state that you cannot 
    answer based on the provided information.

    CONTEXT:
    {context}

    QUESTION:
    {question}
    
    Answer:
    """
    
    custom_rag_prompt = PromptTemplate.from_template(RAG_PROMPT_TEMPLATE)

    print("4. Creating RetrievalQA chain...")
    # Create the RAG chain (RetrievalQA is a common LangChain pattern for this)
    qa_chain = RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",  # Stuffs all documents into a single prompt
        retriever=retriever,
        return_source_documents=True, # Useful for verification
        chain_type_kwargs={"prompt": custom_rag_prompt}
    )
    
    return qa_chain

# --- Main Execution ---
if __name__ == "__main__":
    try:
        # 1. Setup
        rag_retriever = setup_retriever()
        if rag_retriever is None:
            exit()
            
        qa_chain = setup_llm_chain(rag_retriever)
        if qa_chain is None:
            exit()
            
        print("\n--- RAG Pipeline Ready ---")
        
        # 2. Interactive Q&A loop
        while True:
            query = input("\nEnter your question (or type 'quit'):\n> ")
            if query.lower() == 'quit':
                break
            
            print("\nSearching and Generating Answer...")
            
            # Run the RAG chain
            result = qa_chain.invoke({"query": query})
            
            # 3. Output Results
            print("\n" + "="*70)
            print("✨ FINAL ANSWER:")
            print(result['result'])
            print("="*70)
            
            # Optional: Show Source Documents
            print("\n📚 Sources Used:")
            for i, doc in enumerate(result['source_documents']):
                cleaned_content = doc.page_content[:150].replace('\n', ' ')   

                # Only display the beginning of the content for brevity
                print(f"  --- Source {i+1} ---")
                print(f"  Source: {doc.metadata.get('source', 'N/A')}")
                print(f"  Content Snippet: {cleaned_content}...") # Use the pre-processed variable
                              
            print("-" * 70)

    except FileNotFoundError as e:
        print(f"\n[FATAL ERROR]: {e}")
    except Exception as e:
        print(f"\n[FATAL ERROR]: An unexpected error occurred: {e}")
        print("Ensure Ollama is running, the model is pulled, and you have correct library versions.")