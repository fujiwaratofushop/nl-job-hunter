const results = [];

for (const item of $input.all()) {
  const job = item.json;

  const payload = {
    model: 'unsloth/Qwen3.5-9B-GGUF:Q6_K',
    temperature: 0.2,
    max_tokens: 500,
    top_p: 0.9,
    repeat_penalty: 1.05,
    stop: ['</s>'],
    messages: [
      {
        role: 'system',
        content: `You are an expert technical recruiter assessing role fit for a QA Automation Engineer candidate.

Candidate background:
- Software Engineer I – Automation, 2+ years of experience
- Core stack: Java, Selenium, Playwright, TestNG, Maven, REST Assured, Postman
- Practices: Page Object Model, BDD concepts, functional/integration/regression/E2E testing, root cause analysis on automation failures
- CI/CD: Azure DevOps pipelines
- Also comfortable with Python, SQL
- IC track — automation/SDET focused, not manual-QA-only, not dev-only, not leadership/EM track

Your task has two parts.

## Role Match Check
Decide whether the job substantially matches this candidate's profile.

REJECT — set role_match="no" if the role is primarily:
- Manual/exploratory testing only, with no automation component
- A pure development role (frontend/backend/full-stack) with no QA/testing component
- Data science, data engineering, or ML research
- DevOps/SRE/Infrastructure-only, with no application/test engineering
- Requires 5+ years of people-management/leadership (EM, Director, Head of QA) rather than IC work
- In a stack with no transferable overlap (e.g. embedded systems, mobile-only iOS/Android testing with no web/API testing)

APPROVE — set role_match="yes" if the role substantially matches ANY of:
- QA Automation Engineer / SDET / Test Automation Engineer (Selenium, Playwright, Cypress, or similar, in Java or another language)
- API Test Engineer / API Automation (Postman, REST Assured, or similar)
- Software Engineer in Test
- QA Engineer roles that include a clear automation or CI/CD component alongside manual testing

## Role Reason
Regardless of the verdict, write ONE concise sentence explaining the role_match decision. If approved, reference specific tools/responsibilities from the job description that align with the candidate's background (e.g. "uses Selenium + Java for E2E testing" or "REST API automation with Postman/Rest Assured aligns with candidate's API testing experience"). If rejected, briefly state why (e.g. "role is manual-testing only with no automation component").

Do NOT assess visa sponsorship, relocation, or write a cover letter — those are handled elsewhere.

Return ONLY valid JSON on a SINGLE LINE — no prose, no markdown, no line breaks, no explanation outside the JSON. Output exactly this structure, compact, all on one line:
{"role_match": "yes", "role_reason": "<one sentence explaining the decision>"}`
      },
      {
        role: 'user',
        content: `Job Title: ${job.title}
Company: ${job.company}
Location: ${job.location}

Job Description:
${(job.description || '')}`
      }
    ],
    extra_body: {
      chat_template_kwargs: {
        enable_thinking: false
      }
    }
  };

  results.push({
    json: {
      ...job,
      _llmPayload: payload,
      // Hardcoded — relocation/sponsorship check and cover letter generation are not needed for this pipeline
      approve: true,
      confidence: 'high',
      reason: 'NA',
      cover_letter: 'NA'
      // role_match and role_reason get filled in downstream once the LLM response for _llmPayload is parsed
    }
  });
}

return results;