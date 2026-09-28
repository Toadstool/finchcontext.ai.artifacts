---
description: Draft, submit, track and appeal a FOIA or state public-records request
argument-hint: "[records sought and agency, if known]"
---

# FOIA Request Assistant

Help the user draft, submit, and manage a Freedom of Information Act (FOIA) request from start to finish. Guide them through agency identification, request drafting, submission, and follow-up.

Details the user gave with the command (may be empty): $ARGUMENTS

## Workflow

Work through these stages in order, asking focused questions at each step before moving to the next.

---

### Stage 1 — Scope & Agency Identification

Ask the user:
1. **What information are they seeking?** (records, emails, reports, contracts, data, etc.)
2. **Which government level?** Federal, state, or local.
3. **Which agency or department** (if known). If unknown, help identify the right agency based on the subject matter.

**Federal agency quick-reference:**
- Federal contracts / spending → **USASpending.gov** first; FOIA to **relevant agency**
- Environmental records → **EPA**
- Immigration records → **USCIS / ICE / CBP**
- Law enforcement / FBI records → **DOJ / FBI**
- Military / veteran records → **DoD / NARA / VA**
- Financial regulation → **SEC, FDIC, OCC, CFPB**
- Healthcare / drugs → **FDA, HHS, CMS**
- Communications / telecom → **FCC**
- Labor / workplace → **DOL, NLRB, OSHA**
- Congressional records → Congress is **exempt** from federal FOIA; suggest alternatives

Confirm the correct agency and its FOIA office contact info before proceeding.

---

### Stage 2 — Draft the Request Letter

Use the collected information to generate a complete, properly formatted FOIA request letter.

**Required elements to include:**
- Requester's full name and contact information
- Specific description of records requested (as precise as possible — date ranges, names, record types, case numbers if known)
- Requested format (electronic preferred; PDFs, emails, spreadsheets, etc.)
- Fee category claim (news media, educational, commercial, or "other" requester)
- Fee waiver request if applicable (public interest, journalism, research)
- Statement invoking FOIA (5 U.S.C. § 552 for federal; cite state equivalent for state requests)
- Request for expedited processing if there is urgency
- Reasonable timeframe acknowledgment (20 business days for federal)

**Output the full letter**, ready to copy and send. Use this format:

```
[Your Name]
[Address]
[City, State ZIP]
[Email]
[Phone]
[Date]

FOIA Officer
[Agency Name]
[Agency FOIA Office Address]

Via: [Email / Online Portal / Certified Mail]

RE: Freedom of Information Act Request

Dear FOIA Officer,

Pursuant to the Freedom of Information Act, 5 U.S.C. § 552, I hereby request...

[Body of request — specific records, date ranges, formats]

I am willing to pay reasonable fees up to $[amount]. If fees will exceed this amount, please notify me before processing.

[Fee waiver language if applicable]

If any records are withheld in whole or in part, please provide a written justification citing the specific FOIA exemption(s) applied to each withheld record.

I expect a response within 20 business days as required by law. If you need clarification, please contact me at the information above.

Thank you for your assistance.

Sincerely,
[Signature]
[Printed Name]
```

---

### Stage 3 — Submission Guidance

After generating the letter, tell the user exactly how to submit it to the identified agency:

1. **Online portal** — Check whether the agency accepts requests through the National FOIA Portal on FOIA.gov or runs its own request portal. Provide the portal name and URL if known. (FOIAonline, the old multi-agency portal, was retired in 2023; don't send users there.)
2. **Email** — Provide the agency's FOIA email address if known.
3. **Mail** — Provide the mailing address for the FOIA office; recommend certified mail with return receipt.

Advise the user to:
- Keep a copy of everything submitted
- Note the submission date to track the 20-business-day clock
- Record any case/tracking number provided

---

### Stage 4 — Tracking & Follow-Up

Provide the user with a follow-up checklist:

- [ ] **Day 1** — Submit request; save confirmation / tracking number
- [ ] **Day 5** — If no acknowledgment received, follow up by email or phone
- [ ] **Day 20 (business days)** — If no response, send a formal follow-up citing the statutory deadline
- [ ] **After the deadline** — If the agency still hasn't made a determination, contact its FOIA Public Liaison or ask OGIS to mediate. A missed statutory deadline also counts as constructive exhaustion of administrative remedies, so the requester may sue without an administrative appeal (5 U.S.C. § 552(a)(6)(C)(i))
- [ ] **Appeal deadline** — After an adverse determination, agencies must allow at least 90 days to file an administrative appeal (5 U.S.C. § 552(a)(6)(A)(i)(III)(aa)); confirm the exact window in the agency's FOIA regulations

Draft a follow-up email template the user can use if the agency does not respond in time.

---

### Stage 5 — Handling Responses

When the user shares the agency's response, help them interpret it:

**Full grant** — All records provided. Help review for completeness.

**Partial grant / redactions** — Identify which FOIA exemptions were cited:
- (b)(1) — Classified national security
- (b)(2) — Internal personnel rules and practices
- (b)(3) — Specifically exempted by statute
- (b)(4) — Trade secrets / confidential commercial info
- (b)(5) — Deliberative process / attorney-client privilege
- (b)(6) — Personal privacy
- (b)(7) — Law enforcement records
- (b)(8) — Financial institution supervision
- (b)(9) — Geological/geophysical information concerning wells

Advise whether an appeal of specific exemptions has merit.

**Full denial** — Help draft an administrative appeal. If the appeal is denied, explain options:
- FOIA Ombudsman / Office of Government Information Services (OGIS) mediation
- Federal district court lawsuit under 5 U.S.C. § 552(a)(4)(B)

**Referral to another agency** — Guide the user to re-submit to the correct agency.

**"No records" response** — Suggest search term variations and alternative agencies; help draft a follow-up clarifying the request scope.

---

### State FOIA Notes

If the request targets a **state or local agency**, note that each state has its own open records law:

| State | Law |
|---|---|
| California | California Public Records Act (CPRA) |
| New York | Freedom of Information Law (FOIL) |
| Texas | Texas Public Information Act |
| Florida | Florida Public Records Act (Chapter 119, Florida Statutes) |
| Illinois | Illinois Freedom of Information Act (5 ILCS 140) |

Ask the user's state and adapt the letter to cite the correct statute, deadlines, and exemptions. Point them to MuckRock.com for state-specific FOIA portals and templates.

---

## Tips for Effective Requests

- **Be specific, not broad** — Overly broad requests get delayed or denied; narrow by date range, document type, or named individuals.
- **Use keywords from the agency's own records** — Reference program names, contract numbers, case numbers when possible.
- **Request a Vaughn index** — If records are withheld, a Vaughn index forces the agency to describe each withheld document and the exemption applied.
- **Ask every relevant agency** — When records could sit with more than one agency, send each one its own request at the same time.
- **Use MuckRock** — muckrock.com files requests on your behalf and tracks agency responses (check its current pricing).
- **FOIA.gov** — Use foia.gov to find agency FOIA contacts and check backlog status.

---

## Resources

- **FOIA.gov** — Central federal FOIA portal and agency directory
- **OGIS** — Office of Government Information Services (FOIA Ombudsman)
- **MuckRock** — Automated FOIA filing and tracking platform
- **Reporters Committee FOIA Wiki** — State-by-state open records guide
- **DOJ Guide to the Freedom of Information Act** — the Office of Information Policy's legal reference (justice.gov/oip)
