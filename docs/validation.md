# Validation status and evaluation protocol

EqualVoice is an evaluation prototype, not a validated fairness instrument.
The committed fixtures demonstrate the interface and a possible loss of specific
source content under compression. They do not estimate the prevalence of this
failure in deployed systems or establish that the matcher is accurate.

## What is currently checked

- Deterministic aggregation: unit tests exercise preserved, diluted, omitted,
  low-consequence control, and request-error verdicts. Coverage thresholds apply
  to `src/scoring/coverage.ts` only, not the matcher, UI, or whole application.
- The demo uses one cached corpus, one summary, authored reference claims and
  consequence labels, and cached model verdicts. It needs no API key at runtime.
- The summary and matcher are documented as using the same model family. Their
  agreement is not independent validation. Reference claims are not independent
  human verdicts on the summary.
- Fixture provenance is described in the original build documents. No independent
  annotator agreement study or source dataset consent record is included here;
  do not treat the example as representative employee research.

## Proposed next evaluation (not yet performed)

1. Freeze the label rubric and matcher prompt before inspecting held-out results.
   Keep prompt-development examples separate from the test set.
2. Assemble additional source corpora and summaries at several compression levels.
   Record corpus provenance, summarizer model/version, prompt, date, and settings.
   Evaluate different summarizer and judge families where access permits.
3. Ask two annotators to label source-claim/summary pairs independently, without
   seeing matcher verdicts or consequence flags. Collect consequence ratings in
   a separate pass so importance does not determine the coverage label.
4. Use PRESERVED when the substantive claim remains recoverable; DILUTED when the
   topic survives but a material constraint or consequence does not; OMITTED when
   even the topic is absent. Allow an uncertainty/adjudication note rather than
   forcing ambiguous examples into an apparently certain reference label.
5. Report raw agreement and an appropriate chance-adjusted agreement measure,
   the three-class confusion matrix, per-class precision/recall, and flag-level
   false positives/negatives. Compare against a simple topic-overlap baseline.
6. Report uncertainty with resampling at the corpus/summary level; claims sharing
   a summary are dependent. Retain disputed labels and qualitative error cases.
   Do not tune the prompt against the held-out set.

## Interpretation limits

The flag is a review rule: high consequence AND (DILUTED OR OMITTED). An omitted
claim may lack any carrying topic, so a flag alone does not establish assimilation
into a majority theme. The carrying text and source must be inspected.
The interface's selected examples illustrate assimilation; aggregate flags include
both dilution and omission. Content dimensions describe claims, not identities.
The tool does not infer a contributor's protected characteristics, measure group
fairness, or determine which concerns an organization should prioritize.

The selected lighting/noise comment describes lost work time; it does not state
a disability diagnosis or accommodation request. Content labels must not be read
as evidence of contributor identity or a clinical condition.
