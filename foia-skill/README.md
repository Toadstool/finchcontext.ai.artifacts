# FOIA Request AI Skill

A reusable Claude Code skill and template library for drafting, submitting, tracking, and appealing Freedom of Information Act (FOIA) requests at the federal, state, and local level.

## What This Skill Does

The `/foia-request` Claude Code command guides you through the entire FOIA lifecycle:

| Stage | What You Get |
|---|---|
| **1. Agency Identification** | Identify the right agency based on subject matter |
| **2. Request Drafting** | A complete, ready-to-send FOIA letter |
| **3. Submission Guidance** | Portal links, email addresses, mailing instructions |
| **4. Tracking & Follow-Up** | Checklist + follow-up email templates |
| **5. Response Handling** | Interpretation of grants, denials, redactions + appeal drafting |

## Usage

### As a Claude Code Slash Command

The skill is registered as a Claude Code custom command. In any Claude Code session:

```
/foia-request
```

Claude will walk you through a series of questions and produce a tailored FOIA request letter, submission instructions, and follow-up materials.

### Templates (Standalone)

Use the templates in `templates/` directly without the AI skill:

| File | Use Case |
|---|---|
| `federal-foia-letter.md` | Federal agency request letter |
| `foia-appeal-letter.md` | Administrative appeal after denial or non-response |
| `foia-followup-email.md` | Follow-up and status-check emails |

## File Structure

```
.claude/
  commands/
    foia-request.md        ← Claude Code slash command definition

foia-skill/
  README.md                ← This file
  templates/
    federal-foia-letter.md
    foia-appeal-letter.md
    foia-followup-email.md
```

## Key Legal References

- **Federal FOIA statute:** 5 U.S.C. § 552
- **Federal response deadline:** 20 business days (10-day expedited track)
- **Fee categories:** Commercial, news media, educational/scientific, other
- **FOIA exemptions:** (b)(1)–(b)(9)
- **Appeal deadline:** Typically 90 days from denial (varies by agency)
- **FOIA Ombudsman (OGIS):** ogis.archives.gov
- **Federal FOIA portal:** foia.gov

## State FOIA Support

The `/foia-request` skill adapts to state and local requests. Provide your state and the skill will cite the correct statute, deadlines, and exemptions. Key state laws:

- California: California Public Records Act (CPRA) — Gov. Code § 7920 et seq.
- New York: Freedom of Information Law (FOIL) — Public Officers Law § 84 et seq.
- Texas: Texas Public Information Act — Gov. Code Ch. 552
- Florida: Florida Sunshine Law — § 119 et seq.
- Illinois: Freedom of Information Act — 5 ILCS 140

## Tips

- **Be specific** — Requests with precise date ranges and record types get faster responses.
- **Use MuckRock** (muckrock.com) to automate submission and track responses.
- **File in parallel** — Submit to multiple relevant agencies at the same time.
- **Request a Vaughn index** when records are withheld — it forces itemized justification.
