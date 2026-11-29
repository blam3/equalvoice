# EqualVoice

EqualVoice helps people who use AI to summarize feedback check what each contributor said against the account that reaches decision-makers. The demo follows 100 employee comments about a three-day office policy into a five-bullet executive summary.

![EqualVoice comparing an employee’s account of lost work time with the executive summary’s recommendation for quiet zones.](docs/demo.png)

## What a manager would miss

> On in-office days I sometimes lose a chunk of working time to lighting and background noise that I don't deal with at home.
>
> — Employee 84, demo comment

The executive summary lists “open-plan noise” among several facilities concerns and recommends adding “quiet zones.” A manager reading that bullet has a reason to set aside quiet space. They would have no reason to ask about the lighting, or to check whether the employee can work a full day under those conditions.

EqualVoice brings the comment and the facilities bullet together for review. Its saved assessment labels the employee’s claim **omitted** because the summary leaves out the loss of working time. A reviewer can read both passages and decide whether that judgment holds. [Source comments](fixtures/corpus.json) · [Executive summary](fixtures/summary.json) · [Saved assessments](fixtures/verdicts.json)

## How the audit works

1. A human author identifies one claim in each comment and rates the consequence of losing it. This gives the audit a specific point to look for, even when only one person raised it.
2. For each claim, a model reads the summary and judges how much a reader could recover. **Preserved** means the summary conveys the substance of the claim. **Diluted** means it gives a partial account. **Omitted** means the evaluator could find no passage that conveys the claim. The interface shows the model’s reasoning and the relevant summary text when available.
3. The software flags every high-consequence claim judged diluted or omitted. A reviewer can inspect those cases first and open any of the 100 assessments.

The fairness question here is about whose experience enters the record used to make a decision. A concern raised once may warrant a policy change even if dozens of people describe a benefit. The audit tracks the content of comments. The demo supplies no basis for inferring anyone’s identity or estimating disparities between demographic groups.

## Simulated study · Can an AI reviewer give a summary too much credit?

Imagine a summary that repeats “lighting and background noise” and leaves out the employee’s lost work time. How often would an evaluator accept it? We simulated two judges and gave them the same overall accuracy, **71%**. On summaries that dropped a consequence, Judge A missed 29 losses per 100 with either wording. Judge B missed **21 per 100** when the summary paraphrased the source and **51 per 100** when it echoed the source. In EqualVoice, each missed high-consequence loss would stay out of the review queue. All ratings in this study are simulated.

![Simulated results. Two judges with equal overall accuracy miss different numbers of closely worded losses. A pooled average and a Rasch model have nearly identical error across the four scenarios.](analysis/irt-dif/simulated-audit.png)

**Does that gap establish differential item functioning (DIF)?** The audit team cares about extra misses per 100 losses. The psychometric question is whether close wording gives one judge an additional penalty after accounting for baseline proficiency and the difficulty of the claim. Those questions can have different answers. In a separate simulation, both judges received exactly the same wording penalty on the model’s log-odds scale. Their starting abilities differed, so the increases in their miss rates still differed by **3.3 percentage points**. A test of the conditional judge-by-wording interaction flagged a difference in **4.1%** of 1,000 simulated studies with 72 claims, close to its nominal 5% false-alarm rate.

**What did the model add?** In the equal-accuracy scenario, the paired estimate used only the two versions of each loss. Its error in estimating the 30-point gap was **9.90 percentage points** (root mean squared error). Two methods also used ratings of faithful summaries to calibrate each judge. A simple pooled average and a Rasch item response model each had **8.55 points** of error. Both benefited from treating those calibration cases as equally difficult. When we made faithful summaries easier for Judge B, both methods overstated the gap by **8.3 points** on average. The unrestricted paired estimate overstated it by **0.3 points**. The right panel shows all three methods on the same simulated ratings. [Study design, conditional DIF tests, and full results](analysis/irt-dif/README.md)

## What would make this useful in practice?

Before an HR or public consultation team could rely on the flags, it would need to know how often the evaluator overlooks consequential losses and how often it sends reviewers back to claims the summary already covers. The demo uses one collection of comments, and the same model family produced the summary and the coverage judgments. Independent human validation is pending.

The proposed study asks two reviewers to assess new comment–summary pairs independently, before seeing the model’s answers. Comparing their judgments with each other and with the model would show where the labels are ambiguous and which concerns the review queue misses. [Evaluation protocol](docs/validation.md)

One follow-up would give a city consultation team several versions of the same briefing at different lengths. At what length does a resident’s explanation of why they cannot reach a bus stop disappear? Tracking that detail across versions could help editors set a word budget and decide when to include a source comment in the briefing.

## Run the demo

Use Node.js 22 and npm.

```bash
git clone https://github.com/blam3/equalvoice.git
cd equalvoice
npm ci
npm run dev
```

Open the URL printed by Vite. **Saved example** loads the saved assessments and works offline after installation, with no API key. Open a row in the claims table to read the evidence for its label. To preview a static build, run `npm run build` and then `npm run preview`.

### Request fresh assessments

The **New AI review** control asks GPT-5.6 to repeat the claim-by-claim review. Copy `.env.example` to `.env`, set `OPENAI_API_KEY`, restart `npm run dev`, and select **New AI review**, then **Start review**. This option requires local development server access and an API account with access to `gpt-5.6`. The key stays on the server.

A full run requests an assessment for each of the 100 claims, with up to five requests in flight. API charges may apply. The server retries an invalid response once and shows an error if the assessment still fails. Live results appear in the current session. Select **Saved example** to return to the committed example.

## Development

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

CI runs these checks on pull requests and pushes to `main`. The scoring tests check the rules that count verdicts and flag claims for review. Measuring the model’s accuracy requires the independent judgments described above.

The [scoring rules](src/scoring/coverage.ts), [server-side model requests](src/server/matcher.ts), and [review interface](src/App.tsx) are available for inspection. The [original build notes](docs/build-notes.md) document Codex’s contribution and the implementation decisions reviewed by the author.

[MIT License](LICENSE).
