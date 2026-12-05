const { services } = require("../api/_assistant-catalog");

// A local preview of the flow for development without an OpenAI key.
module.exports = function previewReply({ lang, messages }) {
  const say = (th, en) => lang === "th" ? th : en;
  const answer = (text, offerId = null, suggestions = [], action = "none") => ({ text, offerId, suggestions, action });
  const text = messages.at(-1).content.toLowerCase();
  const previousReply = messages.findLast(({ role }) => role === "assistant")?.content || "";

  if (/คุย.*ไลน์|คุย.*line|ทัก.*line|talk.*on line|chat.*on line/.test(text)) {
    return answer(say("ส่งโจทย์ไปคุยกับทีม Bebetter ใน LINE ต่อได้ครับ", "You can take your brief to the Bebetter team on LINE."), null, [], "talk_line");
  }
  if (/เบอร์ติดต่อ|คุยกับทีม|นัดคุย|จองคุย|speak to|talk to|book.*call/i.test(text)) {
    return answer(say("จองคุยกับทีม Bebetter ฟรี 15 นาที เพื่อเล่าโจทย์และคุยเรื่องขอบเขตงานได้ครับ", "Book a free 15-minute call with Bebetter to talk through your problem and the scope."), null, [], "book_call");
  }
  if (/ราคา|กี่บาท|how much|cost|pricing/.test(text) && /ริชเมนู LINE OA|LINE OA rich menu/.test(previousReply)) {
    return answer(services.get("line-oa")[lang].faq[0][1]);
  }
  if (/รวมลิงก์|ลิงก์ร้าน|กระจัดกระจาย|ไบโอ|link.in.bio|links? .*one|social links/.test(text)) {
    return answer(say("ลองใช้ itsme. ครับ เป็นหน้าลิงก์ในไบโอฟรีที่รวมลิงก์ร้าน ช่องทางสั่งซื้อ และโซเชียลไว้ที่เดียว", "Try itsme., a free link-in-bio page where you can put ordering, shop and social links in one place."), "itsme");
  }
  if (/google|กูเกิล|หาร้าน|หา.*ไม่เจอ|แผนที่|seo/.test(text)) {
    return answer(say("ถ้ามีหน้าร้าน ให้เริ่มจากเช็ก Google Business Profile ครับ ชื่อร้าน หมุดแผนที่ และเวลาเปิดช่วยให้ลูกค้าหาคุณเจอ ส่วนเว็บไซต์ค่อยดูเรื่อง SEO เพิ่มได้", "If you have a storefront, start with your Google Business Profile. Check your shop name, map pin and hours. SEO is worth exploring if you also have a website."), "search");
  }
  if (/ริชเมนู|rich menu|วิธีสั่ง|how to order|ค่าส่ง/.test(text)) {
    return answer(say("แนะนำริชเมนู LINE OA ครับ จัดปุ่มดูราคา วิธีสั่งซื้อ และติดต่อแอดมินให้ลูกค้ากดเองจากหน้าแชท จะช่วยลดคำถามซ้ำได้", "Start with a LINE OA rich menu. Put prices, ordering instructions and contact options where customers can find them in the chat."), "rich-menu");
  }
  if (/สต็อก|สถานะออเดอร์|บอท|stock|order status|chatbot/.test(text)) {
    return answer(say("ถ้าลูกค้าถามเรื่องสต็อกหรือสถานะออเดอร์ทาง LINE บ่อย ลองคุยเรื่องบอทแอดมิน LINE OA ครับ เริ่มจากรายการคำถามที่ตอบได้และจุดที่ต้องส่งให้ทีมดูแล", "If customers ask about stock or order status on LINE, consider a LINE OA admin bot. Start by listing common questions and when a person should take over."), "line-bot");
  }
  if (/ตอบแชท|ตอบซ้ำ|คำถามซ้ำ|เรื่องเดิม|ไลน์|line oa|same questions|replying/.test(text)) {
    return answer(say("ลูกค้าถามทางช่องทางไหน และส่วนใหญ่ถามเรื่องอะไรครับ?", "Where do customers message you, and what do they usually ask?"), null, [
      say("ใน LINE OA ส่วนใหญ่ถามราคาและวิธีสั่ง", "On LINE OA, mostly prices and how to order"),
      say("ใน LINE OA ถามเรื่องสต็อกและสถานะออเดอร์", "On LINE OA, mostly stock and order status"),
      say("ส่วนใหญ่ทักมาทาง Facebook", "They mostly message us on Facebook"),
    ]);
  }
  if (/facebook|messenger/.test(text)) {
    return answer(say("ถ้าลูกค้าทักมาทาง Facebook อยู่แล้ว ลองเริ่มจากทำข้อความตอบไว้สำหรับคำถามที่เจอบ่อยในช่องทางนั้นครับ", "If customers already message you on Facebook, start with saved replies for the questions you get most often."));
  }
  if (/คอนเทนต์|โพสต์|คลิป|content|tiktok|reels|posts?/.test(text)) {
    return answer(say("คอนเทนต์รายเดือนน่าจะช่วยได้ครับ ทีมช่วยวางแผน เขียนแคปชัน ออกแบบและจัดตารางโพสต์ให้ลงได้สม่ำเสมอ", "Monthly content could help. The team can plan, write, design and schedule posts so you can publish regularly."), "monthly-content");
  }
  if (/จองคิว|ทำเว็บ|เว็บไซต์|หลังบ้าน|booking|website|landing page/.test(text)) {
    return answer(say("ลองเริ่มจากบริการเว็บไซต์และระบบครับ ระบุให้ชัดว่าลูกค้าควรจองคิว สั่งซื้อ หรือติดต่อได้อย่างไร แล้วค่อยเลือกขนาดงานที่เหมาะ", "Start with websites and systems. Identify the key action, such as booking, ordering or contacting you, then scope the smallest site or system that can handle it."), "website");
  }
  if (/ประชาสัมพันธ์|เปิดตัว|อินฟลูเอนเซอร์|kol|launch|influencer|press release/.test(text)) {
    return answer(say("บริการการตลาดและ PR น่าจะตรงครับ เริ่มจากกำหนดว่าต้องการให้ใครรู้จักคุณ และอยากให้เขาจำอะไรจากการเปิดตัว", "Marketing and PR is a fit. Start by defining who should hear about the launch and what you want them to remember."), "marketing-pr");
  }
  if (messages.length >= 3) return answer(say("เคสนี้ยังเลือกบริการให้ตรงได้ยากครับ ลองคุยกับทีมเพื่อช่วยกันหาจุดเริ่มต้นได้", "I don't have a clear match for this case. A quick chat with the Bebetter team can help you find a starting point."), null, [], "talk_line");
  return answer(say("ขอรายละเอียดเพิ่มนิดนึงครับ ครั้งล่าสุดที่เจอปัญหานี้ คุณหรือลูกค้ากำลังพยายามทำอะไร แล้วติดตรงไหน?", "Could you tell me about the last time this happened? What were you or your customer trying to do, and where did you get stuck?"));
};
