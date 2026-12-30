---
name: evidence-charts
description: Measure a change fairly and show the result as a chart. Use when a pull request or report claims that something got faster, smaller or lighter.
---

# Evidence charts

A claim about speed or size comes with its chart, and a chart comes with its raw samples. `rig-chart` stands for your own command; any tool that draws from a data file works.

## Measure

1. Write down the claim, the workload and what counts as a pass before you measure.
2. Measure old against old first. That difference is the noise.
3. Measure old and new on the same machine, by turns, at least three times each. Timings need more.
4. Save every sample, not only the average, with the commits, machine and command.

For memory, compare the proportional size (PSS) after garbage collection; the resident size counts shared pages more than once. Compare times only within one machine.

## Draw

- **Title:** the result as a sentence, such as "The app is ready 18% sooner". The technical name goes below it.
- **Bars or a line:** bars for before and after, a line for change over time.
- **Every sample is visible,** not only the median.
- **Inside the noise** the chart says "no real change", in grey.
- **A note** gives the machine, the commits, the number of samples and the date.

A flow or a state machine deserves a diagram, with at most about a dozen boxes in plain words.

## Check and deliver

Open the picture. Compare every number with the raw data, and look for labels that overlap. Then:

- In a pull request, put it directly under the claim, with the numbers in the text beside it.
- In a T3 Code thread, make a small HTML page, check it with `html_preview`, and show it with `html_render`.

Draw it again when a later run changes the numbers, and drop the claim when it no longer holds.
