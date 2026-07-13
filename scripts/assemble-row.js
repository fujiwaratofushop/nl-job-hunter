const llmItem = $input.first();
const buildItem = $('Build LLM Request').first();

if (!llmItem?.json || !buildItem?.json) {
  console.log('Missing llmItem or buildItem json');
  return [];
}

// Handle case where the HTTP node returns an array as the top-level json
let llmJson = llmItem.json;
if (Array.isArray(llmJson)) {
  llmJson = llmJson[0];
}

// Try multiple known response shapes:
// - OpenAI-compatible chat: choices[0].message.content
// - OpenAI-compatible legacy completion: choices[0].text
// - llama.cpp native /completion: content
let raw =
  llmJson?.choices?.[0]?.message?.content ??
  llmJson?.choices?.[0]?.text ??
  llmJson?.content ??
  '';

raw = String(raw).trim();

if (!raw) {
  console.log('Empty raw content from LLM response:', JSON.stringify(llmJson).slice(0, 500));
  return [];
}

// Strip markdown code fences anywhere in the string, not just anchored at start/end
raw = raw.replace(/```(?:json)?\s*/gi, '').replace(/```/g, '').trim();

function tryParseJson(str) {
  try {
    return JSON.parse(str);
  } catch (e) {
    // Fallback: extract the outermost { ... } block in case there's
    // preamble/postamble text around the JSON (e.g. "Here's the JSON: {...} Let me know...")
    const start = str.indexOf('{');
    const end = str.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(str.slice(start, end + 1));
      } catch (e2) {
        return null;
      }
    }
    return null;
  }
}

const parsed = tryParseJson(raw);

if (!parsed) {
  console.log('JSON parse failed. Raw content was:', raw.slice(0, 1000));
  return [];
}


const job = buildItem.json;

return [{
  json: {
    date: new Date().toISOString().split('T')[0],
    company: String(job.company || '').trim(),
    title: String(job.title || '').trim(),
    location: String(job.location || '').trim(),
    url: job.url || '',
    relocation_reason: String(parsed.reason || '').trim(),
    relocation_confidence: String(parsed.confidence || '').trim(),
    role_match: String(parsed.role_match || '').trim(),
    role_reason: String(parsed.role_reason || '').trim(),
    cover_letter: "NA",
    status: 'Not Applied'
  }
}];