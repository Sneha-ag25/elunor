# Elunor — AI Study App Project Brief

This project brief separates the core study experience from later features and notes what’s already set up.

## 1. Product vision

Elunor is an AI study workspace for students who currently upload PDFs to ChatGPT and study through conversation.

The app should combine the flexibility of a general AI chat with a study interface built around the student’s own materials. Students should be able to read a PDF, ask questions, generate practice questions, save notes, and track what they’ve studied without switching between apps.

The AI should use uploaded material as its primary source. It can also search the internet when the student wants outside information. It should clearly distinguish what came from the notes, what came from the web, and what it couldn’t verify.

## 2. Core features

### A. Study workspace
- [ ] Show the PDF on the right and the AI chat on the left.
- [ ] Let the student drag the divider to resize both panels.
- [ ] Upload and switch between multiple documents.
- [ ] Keep the current subject, selected documents, and chat context together.
- [ ] Save conversations so students can return to them.
- [ ] Let students select text in the PDF and turn it into a sticky note.
- [ ] Link saved notes and AI answers back to the relevant PDF page.

### B. Supported study materials
- [ ] PDF notes and textbooks
- [ ] Lecture slides and PPT files
- [ ] Syllabi and unit outlines
- [ ] Previous-year question papers (PYQs)
- [ ] Assignments and lab manuals
- [ ] Scanned notes, screenshots, tables, and diagrams
- [ ] Lecture recordings, in a later phase

### C. AI chat with study materials
- [ ] Ask questions about one document or a selected group of documents.
- [ ] Explain a selected passage, formula, diagram, or example.
- [ ] Answer follow-up questions without losing the current topic.
- [ ] Cite the source document and page number.
- [ ] Open the cited page in the PDF viewer.
- [ ] Offer a **notes-only** mode that doesn’t add outside information.
- [ ] Say when the uploaded material doesn’t contain the answer.
- [ ] Compare explanations across notes, textbooks, and PYQs.
- [ ] Let the student choose the level of detail and explanation style.

### D. Study modes
- [ ] **Teacher mode:** explain a topic step by step.
- [ ] **Concept mode:** build understanding before introducing formulas.
- [ ] **Exam mode:** focus on likely question formats and relevant material.
- [ ] **Quick revision:** cover the essentials in the time available.
- [ ] **Viva mode:** ask oral-exam-style questions and give feedback.
- [ ] **Numerical practice:** generate or explain problems step by step.
- [ ] **Formula mode:** collect formulas, define variables, and explain when to use them.
- [ ] **Last-minute revision:** prioritize high-value topics and weak areas.

### E. Notes and revision
- [ ] Generate a one-page summary or detailed topic notes.
- [ ] Create formula sheets, flashcards, and revision sheets.
- [ ] Extract key concepts, definitions, and derivations.
- [ ] Organize generated notes by subject, unit, and topic.
- [ ] Let students edit, save, and revisit notes.
- [ ] Generate a mind map or topic outline.
- [ ] Keep source references attached to generated notes.

### F. Quizzes and practice
- [ ] Generate MCQs, one-line answers, short-answer questions, and paragraph-length questions.
- [ ] Generate viva questions and numerical problems.
- [ ] Make quiz options clickable.
- [ ] Let students attempt questions before revealing answers.
- [ ] Explain incorrect answers and cite the relevant source.
- [ ] Let students choose the topic, question type, difficulty, and number of questions.
- [ ] Save quiz attempts and generate targeted practice from mistakes.

## 3. Syllabus and exam intelligence

### A. Subject and semester organization
- [ ] Create semesters, subjects, units, and topics.
- [ ] Upload a syllabus and map documents to its topics.
- [ ] Show which syllabus topics have study material and which are missing.
- [ ] Track studied, revised, and unstudied topics.
- [ ] Add exam dates and build a revision schedule.

### B. PYQ analysis
- [ ] Upload multiple previous-year papers.
- [ ] Sort questions by syllabus unit and topic.
- [ ] Identify repeated questions and recurring concepts.
- [ ] Show topic frequency and marks distribution where the papers provide enough information.
- [ ] Generate practice questions based on observed patterns.
- [ ] Label predictions as estimates, not guaranteed exam questions.

### C. Weakness tracking
- [ ] Record incorrect quiz answers and topics that need more practice.
- [ ] Show weak areas by subject and unit.
- [ ] Recommend what to revise next.
- [ ] Schedule spaced revision.
- [ ] Track improvement across attempts.

## 4. Internet access and AI tools

- [ ] Let the AI search the web when outside information is needed.
- [ ] Give students a clear choice between **notes only** and **notes + web**.
- [ ] Search academic sources and papers.
- [ ] Add YouTube search for relevant learning resources.
- [ ] Cite web sources and show which claims came from them.
- [ ] Cross-reference web results with uploaded material.
- [ ] Prefer reliable sources and flag conflicting information.
- [ ] Let the AI use study tools, such as quiz generation and syllabus mapping, during a conversation.

The app won’t know everything. It should retrieve relevant information, acknowledge gaps, and avoid presenting guesses as facts.

## 5. App infrastructure

- [ ] User accounts and sign-in
- [ ] Dashboard for subjects, documents, chats, notes, and quizzes
- [ ] File upload, storage, deletion, and processing status
- [ ] Responsive layout and accessible controls
- [ ] Loading, empty, and error states
- [ ] Private user data and access controls
- [ ] Server-side API keys, usage limits, and cost tracking
- [ ] Backups, logging, and error monitoring
- [ ] Feedback collection and usage analytics

## 6. Technology and tools

| Area | Planned tools |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS, shadcn/ui |
| PDF viewer | `react-pdf` |
| Backend | Next.js API routes initially; FastAPI if a separate Python service becomes useful |
| AI model | Groq with `openai/gpt-oss-120b` in the existing prototype; evaluate other model APIs later |
| PDF processing | PyPDF or pdfplumber; add OCR and image understanding for scanned pages and diagrams |
| Retrieval | RAG: extract text, split it into chunks, retrieve relevant passages, and generate answers with citations |
| Embeddings and vector storage | Embedding API and ChromaDB initially; evaluate alternatives as usage grows |
| Accounts and storage | Supabase |
| Design | Figma |
| Development | VS Code, Git, GitHub; optional AI coding tools such as Cursor or GitHub Copilot |
| Hosting | Vercel for Next.js; Railway or Render if a separate backend is needed |

## 7. Build phases

### Phase 0 — Setup
- [x] Create the Next.js app and GitHub repository.
- [ ] Confirm the first user flow and feature priorities.

### Phase 1 — PDF study workspace
- [ ] Build the resizable PDF-and-chat layout.
- [ ] Upload and display PDFs.
- [ ] Connect the chat API.
- [ ] Extract document text and answer questions from it.
- [ ] Add page citations and source-only answers.
- [ ] Add text selection and sticky notes.

### Phase 2 — Study tools
- [ ] Generate summaries, revision notes, and formula sheets.
- [ ] Build interactive quizzes with answer feedback.
- [ ] Save notes, chats, and quiz attempts.
- [ ] Support multiple documents in one study session.

### Phase 3 — Syllabus and exam preparation
- [ ] Organize subjects, units, and syllabi.
- [ ] Map PDFs and PYQs to syllabus topics.
- [ ] Analyze recurring questions and marks distribution.
- [ ] Track weak topics and recommend revision.

### Phase 4 — Web access and advanced tutoring
- [ ] Add web and academic search with citations.
- [ ] Combine uploaded sources with web results.
- [ ] Add tutor, viva, exam, and timed revision modes.
- [ ] Improve support for scanned notes, diagrams, and recordings.

### Phase 5 — Launch and improvement
- [ ] Add accounts, privacy controls, and usage limits.
- [ ] Deploy the app and test it with students.
- [ ] Measure answer accuracy, citation quality, speed, and cost.
- [ ] Improve the workflow based on real study sessions.

## 8. Instructions for the coding assistant

Work with the existing project rather than rebuilding it from scratch. Start by inspecting the repository and identifying what already works. The planned API routes include `/api/chat` and `/api/extract`.

Build one small, testable feature at a time. Explain which files change and why. Keep the first version simple, avoid adding paid services without flagging the cost, and don’t introduce a new framework unless the current stack can’t handle the feature.

The first milestone is complete when a student can upload a PDF, read it beside the chat, ask a question, and click a citation to return to the relevant page.