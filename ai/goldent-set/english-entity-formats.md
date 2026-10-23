# Entity Parsing Formats & Rules (PRD 17.3)

This document specifies the exact formatting standards and parsing rules required for entity extraction across English and Nigerian Pidgin inputs.

---

## 1. Price Parsing Rules

| Raw Input Format | Example Input | Extracted Integer Value (NGN) | Parsing Rule & Notes |
| :--- | :--- | :--- | :--- |
| **Bare Abbreviated Number** | `45` *(in listing context)* | `45000` | In product listing or cost contexts, a bare integer under 100 without currency denotes thousands. Must be read back to the merchant as **₦45,000** for explicit confirmation. |
| **Suffix "k" / "K"** | `45k`, `45K`, `45 k` | `45000` | Suffix `k` or `K` represents thousands ($1\text{k} = 1,000$). Multiply base numeric value by 1,000. |
| **Naira Symbol Format** | `₦45,000`, `N45000`, `₦45k` | `45000` | Strip symbol prefix (`₦`, `N`, `n`) and thousands separators (commas), then parse standard integer. |
| **Explicit Currency Text** | `45,000 naira`, `45k naira` | `45000` | Strip currency text `naira` / `Naira`, remove commas/spaces, then convert to integer. |
| **Word Number Format** | `forty-five thousand` | `45000` | Convert English word numbers into standard integer values. |
| **Standard Numeric Format** | `45000`, `45,000` | `45000` | Standard integer value, strip commas. |

---

## 2. Quantity Parsing Rules

| Raw Input Format | Example Input | Extracted Quantity | Unit Extracted | Parsing Rule & Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Numeric + Unit** | `10 pairs` | `10` | `pairs` | Extract integer and capture trailing unit descriptor. |
| **Word Number** | `ten`, `two` | `10`, `2` | `null` | Convert English number words to integers. |
| **Plain Numeric** | `10`, `5` | `10`, `5` | `null` | Direct integer parsing. |
| **Adjective / Quantifier** | `extra bags`, `more heels` | Implied from context | `null` | Default to `1` unless explicit quantity is present in phrase (e.g., "5 more heels" $\rightarrow$ `5`). |

---

## 3. Due-Date Parsing Rules (`Africa/Lagos` Timezone)

All relative date calculations **MUST** use the local timezone `Africa/Lagos` (UTC+1).

| Phrase | Target Date Calculation | Parsing Logic & Rules |
| :--- | :--- | :--- |
| **"tomorrow"** | `today + 1 day` | Add 1 day to current `Africa/Lagos` calendar date. |
| **"next week"** | `today + 7 days` | Add exactly 7 days to current `Africa/Lagos` calendar date. |
| **"on Friday"** | Next upcoming Friday | Calculates the date of the nearest upcoming Friday following `today`. If today is Friday, evaluates to next Friday (`today + 7 days`). |
| **"end of month"** | Last day of current month | Evaluates to the final calendar day of the active month in `Africa/Lagos`. If today is already the last day of the month, evaluates to `today`. |
| **No date given** *(Credit Sale)* | `null` / Prompt Required | If no due date or date phrase is present during a credit sale request, system **must ask the user** for a due date before finalizing transaction. |