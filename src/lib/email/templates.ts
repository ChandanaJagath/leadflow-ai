export type TemplateLead = {
  name: string;
  keyword: string | null;
  location: string | null;
};

export function renderEmailBody(template: string, lead: TemplateLead) {
  return template
    .replaceAll("{{name}}", lead.name.split(" ")[0] ?? lead.name)
    .replaceAll("{{company}}", lead.name)
    .replaceAll("{{keyword}}", lead.keyword ?? "")
    .replaceAll("{{location}}", lead.location ?? "");
}

export function renderEmailSubject(template: string, lead: TemplateLead) {
  return renderEmailBody(template, lead);
}
