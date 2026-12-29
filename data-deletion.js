/* Account deletion form -> the app's own database; the 5 Star team sees each
   request in the admin site. The key below is the app's public (anonymous) key:
   it can only call functions that are open to visitors. */
const DELETION_URL = "https://gyletmwptxnxtykjtsqe.supabase.co/rest/v1/rpc/request_account_deletion_web";
const DELETION_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd5bGV0bXdwdHhueHR5a2p0c3FlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1NzExNTYsImV4cCI6MjA5MTE0NzE1Nn0._l2CAraf9Ofd2jxcaN_Ud1Rtj8mATn1p0DiERQUwop4";

{
  const en = document.documentElement.lang === "en";
  const form = document.getElementById("deletionForm");
  const btn = document.getElementById("deletionBtn");
  const note = document.getElementById("deletionNote");
  const label = btn.textContent;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const contact = form.contact.value.trim();
    if (contact.length < 3) {
      note.textContent = en ? "Please enter your email or phone number." : "נא למלא דוא\"ל או מספר טלפון.";
      form.contact.focus();
      return;
    }
    btn.disabled = true;
    btn.textContent = en ? "Sending..." : "שולח...";
    try {
      const res = await fetch(DELETION_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: DELETION_KEY, Authorization: "Bearer " + DELETION_KEY },
        body: JSON.stringify({ p_contact: contact, p_reason: form.reason.value.trim() || null }),
      });
      if (!res.ok) throw new Error("deletion request failed: " + res.status);
      form.reset();
      btn.textContent = en ? "Sent ✓" : "נשלח ✓";
      note.textContent = en
        ? "We received your request and will handle it within 30 days."
        : "קיבלנו את הבקשה ונטפל בה תוך 30 יום.";
    } catch (err) {
      console.error(err);
      btn.disabled = false;
      btn.textContent = label;
      note.textContent = (en
        ? "Sending failed. Please try again in a few minutes, or email us at "
        : "השליחה נכשלה. נסו שוב בעוד מספר דקות, או כתבו לנו: ") + "office@5starsnet.com";
    }
  });
}
