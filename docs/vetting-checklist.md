# Vetting checklist (internal)

Run every listing through this before approving in `/admin`. Vetting *is* the product — it's the one thing LinkedIn and the scam-filled boards don't do. When in doubt, reject. A board known for rejecting is worth more than one known for volume.

Rough time budget: **60–90 seconds per listing.** Fast, but never skipped.

---

## The checks

**1. Real company?**
- [ ] Company has a working website and/or a findable LinkedIn/X presence.
- [ ] Name matches the domain of the application link (a "Paystack" job pointing to `paystack-careers.xyz` is a red flag).

**2. Real, specific role?**
- [ ] Job title and description are concrete, not vague ("earn money from home", "no experience needed" → reject).
- [ ] Responsibilities and requirements are actual tech work, not filler.

**3. Application link is legit?**
- [ ] Link opens to a real application page (ATS, company careers page, or a named recruiter email).
- [ ] **Never** links to a form asking the applicant for payment, bank details, or a "training fee". Instant reject.
- [ ] Not a link shortener hiding the destination.

**4. No pay-to-apply, no fees. Ever.**
- [ ] The candidate is never asked for money at any stage. This is the single most important check for the Nigerian market.

**5. Compensation sanity**
- [ ] If a salary is listed, it's plausible for the role and market. "₦2m/month for data entry" is bait — reject.
- [ ] Currency tag matches reality (a genuinely global-pay role is tagged USD/GBP/EUR, not NGN).

**6. Correct classification**
- [ ] `job_type` is right: `national` vs `remote_international` vs `remote_anywhere`.
- [ ] A "remote international" role genuinely accepts Nigeria-based applicants (check for "must be US-based" fine print → if so, reject or reclassify).

**7. Tone & legitimacy**
- [ ] No pressure tactics, no "DM me on WhatsApp to start today", no personal phone numbers in place of a real process.
- [ ] Grammar/formatting isn't a copy-paste scam pattern.

---

## Decision rule

- **All boxes clear →** Approve.
- **Any hard red flag** (pay-to-apply, fake domain, bait comp, "no experience, huge money") →** Reject.
- **Unsure but not alarming** (thin description, small unknown company) → ask the poster one clarifying question by email before approving. Legit employers answer; scammers vanish.

---

## Sourced (Greenhouse/Lever) listings

Auto-sourced jobs still pass through `/admin` as `pending`. They're lower-risk (real ATS endpoints), so the check is lighter:
- [ ] Role genuinely fits Nigerian talent (remote-open, or Nigeria-based).
- [ ] Description imported cleanly (not truncated mid-sentence into nonsense).
- [ ] `apply_url` resolves.

---

## Keep a rejection log

Jot down why you reject things (a note in a spreadsheet is fine). Patterns you spot become: (a) better auto-filters in the sourcing script, and (b) proof points for the public "How we vet" page — "we rejected [N] listings last month" is powerful trust-marketing.
