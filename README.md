# json-flattener-dotted-csv

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/verrydimah-cpu/json-flattener-dotted-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/verrydimah-cpu/json-flattener-dotted-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Flattens a JSON array of nested objects into a dotted-column CSV table in one `JSON.parse` plus one recursive pass: column names are interned in a null-prototype map, cells are CSV-quoted exactly once while flattening, and each row is scattered into a pre-sized array in default-sort header order before a single joined write.

## Run it

```sh
node main.ts
```

It reads the only `.in` file in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes the matching `.out` file to `/output` (or `$MAKEFUN_OUTPUT_DIR`), per the bounty spec: nested plain objects flatten with `.`-joined keys, arrays stay as compact `JSON.stringify` text, null and missing fields are empty cells, columns are sorted with JavaScript's default `sort()`, and every line ends with LF.

---

<sub>Entered on [make.fun](https://make.fun/?ref=verry-dimah&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
