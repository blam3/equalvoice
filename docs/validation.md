# Validation status and evaluation protocol

EqualVoice is an evaluation prototype, not a validated fairness instrument.
The built-in sample data demonstrate the interface and illustrate one way important details can get lost when AI summarizes text. They do not estimate the prevalence of this
failure in deployed systems or prove that our automated detection tool is accurate.

## What is currently checked

- Deterministic aggregation: We have run automated checks to ensure the system reliably tallies up final scores and handles technical errors properly. However, those checks only test the score-calculating code—they do not verify the accuracy of the AI evaluation engine or the user interface.
- The demo runs on pre-recorded sample data: Everything you see in the demo—the original text, the AI summary, the list of key points, and the automated grades—was written and saved in advance. Because it’s pre-loaded, the demo works offline without connecting to a live AI model.
- The AI is currently grading its own homework: Both the tool that wrote the summary and the tool checking the summary come from the same family of AI models, meaning they share the same blind spots. Furthermore, the "answer key" of key points used in the demo wasn't created by independent human reviewers evaluating the summary.
- The sample data is for demonstration only, not real research: While our setup notes explain where the sample text came from, we haven't had multiple human reviewers verify the labels, nor do we have formal participant consent records attached here. Do not treat the demo results as real findings about actual employees.

## Proposed next evaluation (not yet performed)

1. Lock in the grading rules before testing: Finalize our scoring guidelines and AI instructions before looking at the final test data. Keep our practice examples strictly separate from our final exam data so we don't accidentally tailor the system to pass the test.
2. Test across more realistic scenarios and different AI models: Gather a wider variety of source documents and test summaries of varying lengths (from brief to detailed). Carefully log which AI model, settings, and instructions produced each summary, and test using completely different AI brands to summarize versus grade so the system isn't grading itself.
3. Have two humans grade blindly, separating "accuracy" from "importance": Ask two human reviewers to independently check if key points survived in the summary without showing them what the AI thought. Have them rate how important each point is in a separate step, so a point's importance doesn't bias whether they think it was accurately summarized.
4. Use clear, three-tier grading labels with room for nuance: Grade each key point as Preserved (the core message and its details survived), Diluted (the general topic is mentioned, but critical context or impact was stripped out), or Omitted (left out completely). Allow reviewers to flag borderline cases for discussion rather than forcing a rigid yes/no grade.
5. Measure how often the AI agrees with humans—and prove it beats a basic keyword search: Track how often human reviewers agree with each other and with the AI (accounting for lucky guesses). Break down exactly where the AI makes mistakes—such as raising false alarms or missing real omissions—and prove our tool works better than a simple keyword-matching script.
6. Account for statistical margins of error and document edge cases: Calculate our margin of error at the whole-document level (since points within the same summary affect one another). Keep a log of tricky, disputed examples to understand where the tool struggles, and resist tweaking the AI's instructions after seeing the final test results.

## Interpretation limits

A warning flag means "take a closer look," not "minority views were erased": The system flags a point only when it is both high-stakes and either diluted or omitted. Just because a point gets flagged doesn't automatically mean a minority perspective was swallowed up by a majority opinion—sometimes a detail was simply cut out entirely. A human always needs to read the original text and summary side-by-side to see why it happened.

This tool analyzes text, not people or organizational priorities: While our highlighted demo examples show minority viewpoints blending into majority ones, the overall dashboard counts both watered-down points and missing points together. Furthermore, our labels categorize what was written, not who wrote it. The tool does not guess a speaker's background or demographics, measure fairness across demographic groups, or tell leadership which issues matter most.

Don't read medical or demographic assumptions into the examples: For instance, the sample comment about office lighting and noise simply mentions lost productivity—it is not a medical diagnosis or a formal disability accommodation request. Never treat content tags as proof of an employee's identity or health status.
