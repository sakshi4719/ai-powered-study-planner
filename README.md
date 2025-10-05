# RAG Study Assistant

The RAG Study Assistant is a project designed to enhance the study experience by utilizing retrieval-augmented generation (RAG) techniques. This tool allows users to efficiently manage study materials, generate quizzes, identify important content, and create personalized study schedules.

## Features

- **Document Ingestion**: Ingest various document types including study materials, past year papers, and syllabi.
- **Content Preprocessing**: Clean and preprocess documents for effective analysis and retrieval.
- **Index Building**: Create indices for quick retrieval of relevant documents based on user queries.
- **Quiz Generation**: Automatically generate quizzes from study materials, focusing on key concepts.
- **Content Analysis**: Identify important content and concepts to prioritize during study sessions.
- **Study Schedule Creation**: Generate a customized study schedule based on available time and content to cover.

## Project Structure

```
rag-study-assistant
├── src
│   ├── data_processing
│   │   ├── ingest_documents.py
│   │   ├── preprocess.py
│   │   └── index_builder.py
│   ├── rag_model
│   │   ├── retriever.py
│   │   ├── generator.py
│   │   └── pipeline.py
│   ├── quiz_generation
│   │   └── quiz_creator.py
│   ├── content_analysis
│   │   └── content_identifier.py
│   ├── study_schedule
│   │   └── schedule_creator.py
│   └── main.py
├── data
│   ├── raw
│   ├── processed
│   └── indices
├── notebooks
│   └── exploration.ipynb
├── tests
│   ├── test_data_processing.py
│   ├── test_rag_model.py
│   ├── test_quiz_generation.py
│   ├── test_content_analysis.py
│   └── test_study_schedule.py
├── requirements.txt
├── README.md
└── .gitignore
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd rag-study-assistant
   ```

2. Install the required packages:
   ```
   pip install -r requirements.txt
   ```

## Usage

To run the application, execute the following command:
```
python src/main.py
```

Follow the prompts to ingest documents, generate quizzes, analyze content, and create study schedules.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.