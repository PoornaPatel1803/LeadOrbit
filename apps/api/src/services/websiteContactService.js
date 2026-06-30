import axios from "axios";

const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const phonePattern = /(?:\+?\d[\d\s().-]{7,}\d)/g;
const socialPattern = /https?:\/\/(?:www\.)?(linkedin\.com|instagram\.com|facebook\.com|x\.com|twitter\.com)\/[^\s"'<>]+/g;

export async function extractPublicContacts(website) {
  if (!website) return {};
  try {
    const url = website.startsWith("http") ? website : `https://${website}`;
    const { data } = await axios.get(url, {
      timeout: 6000,
      maxContentLength: 750000,
      headers: { "User-Agent": "LeadOrbit MVP contact extractor" }
    });
    const text = String(data);
    const emails = [...new Set(text.match(emailPattern) || [])].slice(0, 5);
    const phones = [...new Set(text.match(phonePattern) || [])].slice(0, 5);
    const socials = [...new Set(text.match(socialPattern) || [])].slice(0, 8);
    return { emails, phones, socials };
  } catch {
    return {};
  }
}
