import torch
from keybert import KeyBERT
from transformers import pipeline

# Global configuration for models
# KeyBERT uses Sentence-Transformers, which it handles internally.
KEYBERT_MODEL = "all-MiniLM-L6-v2"
# BART is a large model, but excellent for abstractive summarization.
SUMMARIZER_MODEL = "facebook/bart-large-cnn"

class ContentIdentifier:
    """
    Handles key concept extraction and abstractive content summarization 
    using open-source models (KeyBERT and HuggingFace Transformers).
    """

    def __init__(self):
        # Initialize KeyBERT for concept extraction
        print(f"Loading KeyBERT model: {KEYBERT_MODEL}...")
        self.kw_model = KeyBERT(model=KEYBERT_MODEL)
        
        # Initialize HuggingFace pipeline for summarization
        print(f"Loading Summarization model: {SUMMARIZER_MODEL}...")
        self.summarizer = pipeline(
            "summarization", 
            model=SUMMARIZER_MODEL,
            tokenizer=SUMMARIZER_MODEL,
            # Use CUDA if available, otherwise CPU
            device=0 if torch.cuda.is_available() else -1 
        )
        print("Models loaded successfully.")

    def identify_key_concepts(self, text: str, top_n: int = 5) -> list[str]:
        """
        Extracts key concepts/keywords from the text using KeyBERT.
        
        Args:
            text: The input text content.
            top_n: The number of key phrases to return.
            
        Returns:
            A list of key phrases (strings).
        """
        # Extract keywords using Maximal Marginal Relevance (MMR) 
        # for diverse, relevant keywords.
        keywords = self.kw_model.extract_keywords(
            text, 
            keyphrase_ngram_range=(1, 3), # Allow single words up to trigrams
            stop_words='english',
            use_mmr=True, # Improves diversity
            diversity=0.5, # Balance relevance and diversity
            top_n=top_n
        )
        
        # KeyBERT returns [(phrase, score)], so we only take the phrase
        return [phrase for phrase, score in keywords]

    def summarize_content(self, text: str, max_length: int = 150, min_length: int = 40) -> str:
        """
        Generates an abstractive summary of the content using a 
        HuggingFace BART model.
        
        Args:
            text: The input text content.
            max_length: The maximum length of the generated summary.
            min_length: The minimum length of the generated summary.
            
        Returns:
            The generated abstractive summary string.
        """
        
        # Note: BART-large-cnn has an input token limit (usually 1024), 
        # the pipeline handles truncation automatically.
        result = self.summarizer(
            text,
            max_length=max_length,
            min_length=min_length,
            do_sample=False,  # Use beam search for higher quality
            length_penalty=2.0
        )
        
        # The result is a list of dictionaries; we extract the text.
        return result[0]['summary_text']

# --- Testing Block ---

if __name__ == "__main__":
    # Sample document is the original RAW_TEXT from the first step
    SAMPLE_DOCUMENT = """
    Introducing RNNs 
The Sun rises in the ____ 
If we were asked to predict the blank term in the preceding sentence, we would 
probably say east. Why would we predict that the word east would be the right 
word here? Because we read the whole sentence, understood the context, and 
predicted that the word east would be an appropriate word to complete the 
sentence. 
If we use a feedforward neural network to predict the blank, it would not predict 
the right word. This is due to the fact that in feedforward networks, each input is 
independent of other input and they make predictions based only on the current 
input, and they don't remember previous input. 
Thus, the input to the network will just be the word preceding the blank, which 
is the word the. With this word alone as an input, our network cannot predict the 
correct word, because it doesn't know the context of the sentence, which means 
that it doesn't know the previous set of words to understand the context of the 
sentence and to predict an appropriate next word. 
Here is where we use RNNs. They predict output not only based on the current 
input, but also on the previous hidden state. Why do they have to predict the 
output based on the current input and the previous hidden state? Why can't they 
just use the current input and the previous input? 
This is because the previous input will only store information about the previous 
word, while the previous hidden state will capture the contextual information 
about all the words in the sentence that the network has se en so far. Basically, 
the previous hidden state acts like a memory and it captures the context of the 
sentence. With this context and the current input, we can predict the relevant 
word. 
For instance, let's take the same sentence,  The sun rises in the ____.  As shown 
in the following figure, we first pass the word  the as an input, and then we pass 
the next word,  sun, as input; but along with this, we also pass the previous 
hidden state, . So, every time we pass the input word, we also pass a previous 
hidden state as an input. 
In the final step, we pass the word  the and also the previous hidden state  h3, 
which captures the contextual information about the sequence of words that the 
network has seen so far. Thus,  h3 acts as the memory and  stores information
2 
 
about all the previous words that the network has seen. With  h3 and the current 
input word (the), we can predict the relevant next word: 
 
In a nutshell, an RNN uses the previous hidden state as memory which captures 
and stores the contextual information (input) that the network has seen so far. 
RNNs are widely applied for use cases that involve sequential data, such as time 
series, text, audio, speech, video, weather, and much more. They have  been 
greatly used in various  natural lan guage processing  (NLP) tasks, such as 
language translation, sentiment analysis, text generation, and so on. 
The difference between feedforward networks and RNNs 
A comparison between an RNN and a feedforward network is shown in the 
following diagram:
3 
 
As you can observe in the preceding diagram, the RNN contains a looped 
connection in the hidden layer, which implies that we use the previous 
hidden state along with the input to predict the output. 
Still confused? Let's look at the following unrolled version  of an RNN. 
But wait; what is the unrolled version of an RNN? 
It means that we roll out the network for a complete sequence. Let's 
suppose that we have an input sentence with  T words; then, we will 
have 0 to T-1 layers, one for each word, as shown in the following figure: 
 
As you can see in the preceding figure, at the time step  t = 1 , the 
output y1 is predicted based on the current input  x1 and the previous 
hidden state  h0. Similarly, at time step  t=2, y2 is predicted using the 
current input x2 and the p revious hidden state  h1. This is how an RNN 
works; it takes the current input and the previous hidden state to predict 
the output.
4 
 
Forward propagation in RNNs 
Let's look at how an RNN uses forward propagation to predict the 
output; but before we jump right in, let's get familiar with the notations: 
 
The preceding figure illustrates the following: 
  represents the input to hidden layer weight matrix 
  represents the hidden to hidden layer weight matrix 
  represents the hidden to output layer weight matrix 
The hidden state  at a time step  can be computed as follows: 
 
That is, hidden state at a time step, t = tanh ([input to hidden layer 
weight x input] + [hidden to hidden layer weight x previous hidden 
state]). 
The output at a time step  can be computed as follows: 
 
That is, output at a time step, t = softmax (hidden to output layer 
weight x hidden state at a time t). 
We can also represent RNNs as shown in the following figure. As you can 
see, the hidden layer is represented by an RNN block, which implies that
5 
 
our network is an RNN, and previous hidden states are used in 
predicting the output: 
 
The following diagram shows how forward propagation works in an 
unrolled version of an RNN: 
 
 
We initialize the initial hidden state  with random values. As you 
can see in the preceding figure, the output, , is predicted based on the 
current input,  and the previous hidden state, which is an initial 
hidden state, , using the following formula:

    """
    
    # Initialize the identifier (this loads the models)
    try:
        identifier = ContentIdentifier()

        print("-" * 50)
        print("🚀 Testing Key Concept Extraction...")
        
        # Test identify_key_concepts
        concepts = identifier.identify_key_concepts(SAMPLE_DOCUMENT, top_n=7)
        print("Extracted Key Concepts:")
        for i, concept in enumerate(concepts):
            print(f"  {i+1}. {concept}")
        
        print("-" * 50)
        print("📝 Testing Content Summarization...")
        
        # Test summarize_content
        summary = identifier.summarize_content(SAMPLE_DOCUMENT, max_length=100, min_length=20)
        print("Generated Abstractive Summary:")
        print(summary)
        print("-" * 50)

    except Exception as e:
        print(f"\nAn error occurred during testing. Ensure 'torch' and 'transformers' dependencies are met.")
        print(f"Error: {e}")