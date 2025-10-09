import os
import glob
import yaml
import sys
from typing import List, Dict, Any

# LangChain Imports for RAG and LLM
# NOTE: You must have these installed: 
# pip install langchain-google-genai langchain-community langchain python-yaml chromadb sentence-transformers
from langchain_community.document_loaders import PyPDFLoader, UnstructuredWordDocumentLoader, TextLoader
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_google_genai import ChatGoogleGenerativeAI 
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain
from langchain.chat_models.base import BaseChatModel 

# --- 0. CONFIGURATION ---
# IMPORTANT: Use environment variable or pass key directly in run_adaptive_study_system.
GEMINI_MODEL = "gemini-2.5-flash" 
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2" 
PERSIST_DIR = "./chroma_db_gemini" 
RAW_DATA_DIR = "./data/raw" 
QUIZ_OUTPUT_DIR = "./quizzes_gemini" 

# ❌ REMOVE THE GLOBAL LLM INITIALIZATION AND API KEY HERE. IT CAUSES THE ERROR. 
# MY_API_KEY = "AIzaSyAS4T80fmXGFrZ5pXShfx5fCp3Yg9qLPEY"
# llm = ChatGoogleGenerativeAI(model=GEMINI_MODEL, google_api_key=MY_API_KEY)

# Adaptive Thresholds
MIN_QUESTIONS = 20
PASS_SCORE_PERCENTAGE = 0.70 
MIN_AVG_CONFIDENCE = 3.0      


# --- 1. DATA INGESTION AND INDEXING (No changes needed) ---

def load_documents(data_directory) -> List[Any]:
    """Loads PDF, DOCX, and TXT files using LangChain loaders."""
    
    print(f"\n--- Starting Document Loading from: {os.path.abspath(data_directory)} ---")
    
    # Collect file paths
    all_files = glob.glob(os.path.join(data_directory, '*.pdf')) + \
                glob.glob(os.path.join(data_directory, '*.docx')) + \
                glob.glob(os.path.join(data_directory, '*.txt'))
    
    if not all_files:
        print(f"[ERROR] No documents found in {data_directory}. Please add files and restart.")
        sys.exit(1)

    documents = []
    
    for filepath in all_files:
        print(f"[INFO] Processing: {os.path.basename(filepath)}")
        try:
            if filepath.endswith('.pdf'):
                loader = PyPDFLoader(filepath)
            elif filepath.endswith('.docx'):
                loader = UnstructuredWordDocumentLoader(filepath)
            elif filepath.endswith('.txt'):
                loader = TextLoader(filepath, encoding='utf-8')
            else:
                continue

            documents.extend(loader.load())
        except Exception as e:
            print(f"[ERROR] Loading {os.path.basename(filepath)}: {e}")

    print(f"--- Document Loading Complete. Total LangChain Documents: {len(documents)} ---")
    return documents

def create_vector_store(data_directory):
    """Loads documents, splits them, and creates/updates the Chroma vector store."""
    
    if os.path.exists(PERSIST_DIR):
        print(f"\n[INFO] Loading existing vector store from {PERSIST_DIR}")
        embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME)
        vectorstore = Chroma(
            persist_directory=PERSIST_DIR, 
            embedding_function=embeddings, 
            collection_name="adaptive_study_data"
        )
        return vectorstore

    print("\n--- Creating New Vector Store ---")
    documents = load_documents(data_directory)

    # Split Documents into Chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len
    )
    chunks = text_splitter.split_documents(documents)
    print(f"[INFO] Split into {len(chunks)} text chunks.")

    # Create Embeddings and Store in Chroma
    print("[INFO] Creating embeddings (This may take a minute)...")
    embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME)
    
    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=PERSIST_DIR,
        collection_name="adaptive_study_data"
    )
    vectorstore.persist()
    print(f"[SUCCESS] Vector store created and saved to {PERSIST_DIR}")
    return vectorstore

# --- 2. QUIZ GENERATION AND SAVING ---

def save_quiz_yaml(topic: str, quiz_yaml: str) -> str:
    """Saves the generated YAML string to a file."""
    if not os.path.exists(QUIZ_OUTPUT_DIR):
        os.makedirs(QUIZ_OUTPUT_DIR)
        
    # Create a clean file name
    safe_topic = topic.lower().replace(' ', '_').replace('/', '_').replace(':', '')
    filepath = os.path.join(QUIZ_OUTPUT_DIR, f"quiz_{safe_topic}.yaml")
    
    try:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(quiz_yaml)
        print(f"\n[SAVED] Quiz saved successfully to: {filepath}")
        return filepath
    except Exception as e:
        print(f"[ERROR] Failed to save quiz YAML to file: {e}")
        return ""

# The llm object is passed correctly as an argument
def generate_quiz(topic: str, vectorstore: Chroma, llm: BaseChatModel) -> str:
    """Uses RAG to find context and generates a quiz in YAML format."""
    
    print(f"\n--- Generating Quiz for Topic: '{topic}' ---")

    # 1. Retrieval (RAG Step)
    retriever = vectorstore.as_retriever(search_kwargs={"k": 5})
    context_docs = retriever.invoke(topic)
    context = "\n---\n".join([doc.page_content for doc in context_docs])
    
    print(f"[INFO] Retrieved {len(context_docs)} relevant text chunks from the knowledge base.")

    # 2. Generation Prompt (LLM Step)
    quiz_prompt = PromptTemplate(
        template="""
        You are an expert quiz generator. Your task is to create exactly {min_questions} challenging multiple-choice questions 
        based ONLY on the provided CONTEXT about the topic '{topic}'.
        
        The questions must be difficult and require deep understanding.
        Format your entire output strictly as a YAML list of objects. DO NOT include any explanatory text, headers, or markdown outside of the YAML block.
        
        CONTEXT:
        {context}

        YAML SCHEMA:
        - question: <question text>
          options:
            - <option A>
            - <option B>
            - <option C>
            - <option D>
          correct_index: <0, 1, 2, or 3 corresponding to the correct option>
          
        QUIZ (YAML Format):
        """,
        input_variables=["topic", "context", "min_questions"]
    )
    
    # 3. LLM Chain Execution
    quiz_chain = LLMChain(llm=llm, prompt=quiz_prompt)
    
    result = quiz_chain.invoke({
        "topic": topic,
        "context": context,
        "min_questions": MIN_QUESTIONS
    })
    
    # Clean up the output to ensure it's valid YAML (Needed for robust parsing)
    quiz_output = result['text'].strip()
    if '```yaml' in quiz_output:
        quiz_output = quiz_output.split('```yaml')[1].split('```')[0].strip()
    
    return quiz_output

# --- 3. ADAPTIVE DECISION AND REMEDIATION ---

def get_user_input(total_questions: int) -> Dict[str, float]:
    """Simulates user interaction by reading score and confidence from the terminal."""
    
    print("\n" + "="*50)
    print("--- SIMULATED QUIZ RESULTS INPUT ---")
    
    while True:
        try:
            score_str = input(f"Enter your total correct score (0 to {total_questions}): ")
            score = int(score_str)
            if 0 <= score <= total_questions:
                break
            print(f"Invalid score. Must be between 0 and {total_questions}.")
        except ValueError:
            print("Invalid input. Please enter a number.")
            
    while True:
        try:
            confidence_str = input("Enter your average confidence (1.0 to 5.0): ")
            confidence = float(confidence_str)
            if 1.0 <= confidence <= 5.0:
                break
            print("Invalid confidence. Must be between 1.0 and 5.0.")
        except ValueError:
            print("Invalid input. Please enter a number (e.g., 3.5).")
            
    return {"score": score, "confidence": confidence}

# The llm object is passed correctly as an argument
def provide_adaptive_feedback(topic: str, score: int, total_questions: int, confidence: float, llm: BaseChatModel):
    """Determines whether to advance or provide remediation based on thresholds."""
    
    score_pct = score / total_questions
    print("\n" + "="*50)
    print("--- ADAPTIVE DECISION ---")
    print(f"Score: {score}/{total_questions} ({score_pct:.1%}%)")
    print(f"Avg Confidence: {confidence:.2f}/5.0")

    meets_mastery = score_pct >= PASS_SCORE_PERCENTAGE
    meets_confidence = confidence >= MIN_AVG_CONFIDENCE

    if meets_mastery and meets_confidence:
        print("\n✅ **Mastery Achieved!** You performed well and were confident.")
        print(f"Suggestion: You are cleared to move to the next topic after '{topic}'.")
    else:
        print("\n⚠️ **Remediation Required.** Score or confidence threshold not met.")
        print("ACTION: Generating personalized tutor feedback...")
        
        # Determine the reason for remediation
        reason = []
        if not meets_mastery:
            reason.append(f"The score of {score_pct:.1%} did not meet the {PASS_SCORE_PERCENTAGE:.1%} requirement.")
        if not meets_confidence:
            reason.append(f"The average confidence of {confidence:.2f} did not meet the {MIN_AVG_CONFIDENCE:.1f}/5.0 requirement.")
        
        remediation_prompt = PromptTemplate(
            template="""
            You are a world-class tutor providing personalized, detailed, and encouraging feedback. The student just failed to meet the required
            thresholds for the topic '{topic}'.
            
            Your task is to provide a detailed, supportive explanation covering the core concepts of '{topic}', focusing on the most likely
            areas of confusion (e.g., difficult definitions, common misconceptions).
            
            Then, suggest 3 specific, related concepts or prerequisites they should review before moving on.
            
            FORMAT:
            ## Detailed Explanation for {topic}
            <A few paragraphs of tutoring>
            
            ## Suggested Review Topics
            1. <Related Topic 1>
            2. <Related Topic 2>
            3. <Related Topic 3>
            """,
            input_variables=["topic", "reason"]
        )
        
        remediation_chain = LLMChain(llm=llm, prompt=remediation_prompt)
        
        result = remediation_chain.invoke({
            "topic": topic,
            "reason": " and ".join(reason)
        })
        
        print("\n" + "*"*70)
        print("TUTOR FEEDBACK:")
        print(result['text'].strip())
        print("*"*70)

# --- MAIN EXECUTION ---

def run_adaptive_study_system():
    # 1. Setup Data Directory
    if not os.path.exists(RAW_DATA_DIR):
        os.makedirs(RAW_DATA_DIR)
        print(f"[SETUP] Created directory: {RAW_DATA_DIR}")
    
    # Create a dummy data file if the directory is empty for initial testing
    if not glob.glob(os.path.join(RAW_DATA_DIR, '*.*')):
        with open(os.path.join(RAW_DATA_DIR, 'dummy_ml_basics.txt'), 'w', encoding='utf-8') as f:
            f.write("A Convolutional Neural Network (CNN) is a deep learning model primarily used for analyzing visual imagery. Key components include convolutional layers, which apply filters to input data to create feature maps, and pooling layers, which reduce the dimensionality. The activation function, often ReLU, introduces non-linearity. This structure allows the network to learn complex patterns hierarchically. Backpropagation is the method used to adjust weights during training.")
            f.write("Gradient Descent is an optimization algorithm used to minimize the loss function by iteratively moving in the direction of steepest descent. Different optimizers, such as Adam and RMSprop, adapt the learning rate to improve convergence speed and stability.")
        print("[SETUP] Created a dummy text file to simulate your raw documents. Indexing will proceed.")

    # 2. Setup LLM and Vector Store
    # 🔑 FIX: Re-initialize llm here using the key, ensuring it's the local variable used by the rest of the function.
    try:
        # NOTE: Since the key is already set globally in the code snippet you provided (MY_API_KEY), 
        # we will use that for initialization here for simplicity, but it's not secure practice.
        # For secure practice, use os.getenv("GEMINI_API_KEY").
        
        # We must get the key value here from the original global line.
        # Since I can't access the original global scope, I'll temporarily define the key here 
        # for the fix. YOU SHOULD REPLACE THIS WITH YOUR REAL KEY OR USE AN ENVIRONMENT VARIABLE.
        MY_API_KEY_LOCAL = "AIzaSyAS4T80fmXGFrZ5pXShfx5fCp3Yg9qLPEY" 

        # ⬅️ Correct Initialization: Pass the key directly to avoid the ADC error.
        llm = ChatGoogleGenerativeAI(model=GEMINI_MODEL, google_api_key=MY_API_KEY_LOCAL)
        
        llm.invoke("Test") # Quick check for connection
        print(f"[INFO] Successfully initialized Gemini model: {GEMINI_MODEL}")

    except Exception as e:
        print(f"\n[FATAL ERROR] Cannot connect to Gemini API or load model '{GEMINI_MODEL}'.")
        # Removed the confusing environment variable check, as we are now passing the key directly
        print(f"Error details: {e}")
        sys.exit(1)

    vectorstore = create_vector_store(RAW_DATA_DIR)
    
    # 3. Get Topic Input
    print("\n" + "="*50)
    print("--- ADAPTIVE QUIZ SYSTEM START ---")
    topic_to_study = input("Enter the topic you want a quiz on (e.g., 'Activation Functions in CNNs'): ")

    # 4. Generate and Display Quiz
    try:
        # Pass the locally initialized llm object to the function
        quiz_yaml_output = generate_quiz(topic_to_study, vectorstore, llm)
    except Exception as e:
        print(f"\n[ERROR] Quiz generation failed: {e}")
        return

    # 4b. Save the generated YAML to a file
    filepath = save_quiz_yaml(topic_to_study, quiz_yaml_output)

    # Print the quiz in the terminal as requested
    print("\n" + "="*70)
    print("--- GENERATED QUIZ (YAML FORMAT - For Review) ---")
    print(quiz_yaml_output)
    print("="*70)
    
    # Try to parse the quiz to get the actual number of questions
    try:
        generated_quiz = yaml.safe_load(quiz_yaml_output)
        if not isinstance(generated_quiz, list) or not generated_quiz:
             raise ValueError("Generated content is empty or not a list of questions.")
        total_questions = len(generated_quiz)
    except (yaml.YAMLError, ValueError) as e:
        print(f"\n[WARNING] Could not reliably parse YAML to count questions. Assuming {MIN_QUESTIONS} questions.")
        print(f"Error detail: {e}")
        total_questions = MIN_QUESTIONS
        
    # 5. Simulate User Input
    user_results = get_user_input(total_questions)
    
    # 6. Provide Adaptive Feedback
    provide_adaptive_feedback(
        topic=topic_to_study,
        score=user_results['score'],
        total_questions=total_questions,
        confidence=user_results['confidence'],
        llm=llm
    )

if __name__ == "__main__":
    run_adaptive_study_system()