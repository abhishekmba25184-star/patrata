// Ready-made application texts, filled on the device from the resume and the job. Used when the AI is off.
import { findSkills } from "../lib/skills.js";
import { DEGREES } from "../lib/profile.js";

const list = a => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);

function facts(c) {
  const p = c.profile || {}, job = c.job || {};
  const asked = findSkills(job.text || "");
  const mine = p.skills || [];
  const overlap = asked.filter(s => mine.includes(s)).slice(0, 3);
  const skills = (overlap.length ? overlap : mine.slice(0, 3));
  const d = DEGREES.find(x => x.id === (p.degrees || [])[0]);
  const degree = d ? d.label.split(" / ")[0] : "";
  const year = p.gradYear ? `${p.gradYear} batch` : "";
  const months = p.experienceMonths || 0;
  const exp = months >= 12 ? `${Math.round(months / 12 * 10) / 10} years of work experience` : months > 0 ? `${months} months of work experience` : "";
  const intro = [degree && `${degree} student`, year && `(${year})`].filter(Boolean).join(" ") || "final-year student";
  const an = /^[AEIOUM]/i.test(intro) ? "an" : "a";
  return { role: job.title || "[role]", company: job.company || "[company]", skills, intro, an, exp, degree };
}

export function templateKit(c, { recipient = "", college = "", tone = "professional" } = {}) {
  const f = facts(c);
  const to = recipient || "Hiring Team";
  const skillLine = f.skills.length ? `hands-on work with ${list(f.skills)}` : "[the skills from your resume that this job asks for]";
  const expLine = f.exp ? `I bring ${f.exp}, ` : "I bring ";
  const short = tone === "concise";
  const coverLetter = [
    `Dear ${to},`,
    `I am writing to apply for the ${f.role} role at ${f.company}. I am ${f.an} ${f.intro}, and this role matches what I have been building towards: [one line on why this company or team interests you].`,
    `${expLine}along with ${skillLine}. In [your most relevant role or project], I [what you did], which [the result, with a number if you have one].`,
    short ? "" : `I would also bring [a second strength, such as a project, competition or certification] to the team, where [how it connects to a responsibility in the job post].`,
    `I would welcome the chance to discuss how I can contribute to ${f.company}. Thank you for your time.`,
    `Regards,\n[Your name]`
  ].filter(Boolean).join("\n\n");
  const email = {
    subject: `Application for ${f.role}${f.degree ? `: ${f.degree}` : ""}`,
    body: [`Dear ${to},`, `I would like to apply for the ${f.role} role at ${f.company}. I am ${f.an} ${f.intro}${f.exp ? ` with ${f.exp}` : ""}, and I have worked with ${f.skills.length ? list(f.skills) : "[relevant skills]"}.`, `My resume is attached. I would be glad to share anything else you need.`, `Regards,\n[Your name]`].join("\n\n")
  };
  const linkedinNote = `Hi [Name], I am ${f.an} ${f.intro} applying for the ${f.role} role at ${f.company}. I would value connecting and learning about the team.`.slice(0, 280);
  const referralNote = `Hi [Name], ${college ? `fellow ${college} student here. ` : ""}I am applying for the ${f.role} role at ${f.company}. Could I ask you two quick questions about the team?`.slice(0, 280);
  const referralMessage = `Thank you for connecting. I am [Your name], ${f.an} ${f.intro}, applying for the ${f.role} role at ${f.company} (job link: [paste link]). ${f.exp ? `I bring ${f.exp} and ` : "I bring "}${f.skills.length ? `experience with ${list(f.skills)}` : "[your most relevant skills]"}. If you feel I am a fit, would you consider referring me? I can share my resume right away. No worries at all if this is not possible.`;
  const followUp = { subject: `Following up: ${f.role} application`, body: `Dear ${to},\n\nI applied for the ${f.role} role at ${f.company} on [date] and wanted to follow up. I remain very interested and would be happy to share anything else that helps.\n\nRegards,\n[Your name]` };
  return { coverLetter, email, linkedinNote, referralNote, referralMessage, followUp };
}

// Mock interview questions without the AI: common panel questions plus ones built from the job and resume.
const BANK = {
  "HR and behavioural": [
    ["Tell me about yourself.", "Opening", "Clarity and a story that leads to this role", ["Present: who you are now", "Past: one or two proof points", "Future: why this role next"]],
    ["Describe a time you worked in a team that disagreed. What did you do?", "Behavioural", "Teamwork and handling conflict", ["The situation, briefly", "What you did, specifically", "The outcome and what you learnt"]],
    ["Tell me about a mistake you made and how you handled it.", "Behavioural", "Honesty and learning", ["A real mistake, owned", "How you fixed it", "What you do differently now"]],
    ["What is your biggest strength, with an example?", "Behavioural", "Self-awareness backed by evidence", ["One strength, not five", "A specific example", "Why it matters for this job"]],
    ["Where do you see yourself in three years?", "Motivation", "Ambition that fits the role", ["Skills you want to build", "How this role leads there", "Realistic, not a different career"]],
    ["Tell me about a time you worked under a tight deadline.", "Behavioural", "Prioritising under pressure", ["What was at stake", "How you planned and prioritised", "The result, on time or not"]]
  ],
  "Case and guesstimate": [
    ["Estimate the number of cups of tea sold in Pune in a day.", "Case", "Structure and sensible assumptions", ["Break the population into groups", "State assumptions out loud", "Sanity-check the final number"]],
    ["A food delivery app's orders fell 15% in one city last month. How would you find out why?", "Case", "Structured diagnosis", ["Clarify the metric and time frame", "Split into internal and external causes", "Say which data you would check first"]],
    ["Should a mid-sized FMCG company launch a premium version of its main product?", "Case", "Business judgement", ["Customer demand and willingness to pay", "Margins and cannibalisation", "A clear recommendation with risks"]],
    ["Estimate the market size for laptops sold to college students in India each year.", "Case", "Top-down sizing", ["Number of students", "Share who buy each year", "Average price, then the total"]]
  ]
};

export function templateQuestions(c, { style = "Mixed", count = 5 } = {}) {
  const f = facts(c);
  const p = c.profile || {};
  const role = f.role, company = f.company;
  const asked = findSkills(c.job?.text || "").slice(0, 3);
  const own = [
    ["Walk me through your resume, and why you are applying for this role.", "Opening", "Your story and motivation", ["The two or three points most relevant to this role", "Why now", "Under two minutes"]],
    [`Why do you want to work at ${company}?`, "Motivation", "Research and genuine interest", ["Something specific about the company", "How the role fits your goals", "What you would add"]],
    [`What do you think a ${role} does day to day, and which part suits you best?`, "Role skills", "Understanding of the role", ["The main tasks from the job post", "Which you have done before", "What you would need to learn"]],
    ...asked.map(s => [`Tell me about a time you used ${s}. What did you do, and what changed because of it?`, "Role skills", `Real depth in ${s}`, ["The task and why it mattered", `How you used ${s}`, "The result, with a number if possible"]]),
    ...(p.experienceMonths ? [["What did you achieve in your work experience that you are proudest of?", "Resume", "Impact in your past role", ["The situation", "Your own contribution", "The measurable result"]]] : []),
    ["Tell me about a project on your resume. What would you do differently now?", "Resume", "Ownership and reflection", ["The goal and your part", "What went well", "One honest improvement"]]
  ];
  let pool = style === "HR and behavioural" ? BANK["HR and behavioural"]
    : style === "Case and guesstimate" ? BANK["Case and guesstimate"]
    : style === "Role and technical" || style === "Resume deep-dive" ? own.slice(2).concat(own.slice(0, 2))
    : [own[0], ...own.slice(2, 4), BANK["HR and behavioural"][1], own[1], ...own.slice(4), BANK["HR and behavioural"][4]];
  pool = pool.filter((q, i, a) => a.findIndex(x => x[0] === q[0]) === i);
  return pool.slice(0, count).map(([q, kind, why, lookFor]) => ({ q, kind, why, lookFor }));
}
