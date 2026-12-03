/* News posts. Product posts are taken from Webbebetter-MCP/lib/projects.ts
   (with their real publish dates); the guides and the studio note are built
   from the service and process copy in lib/site.ts, and the free-kit post from
   lib/freeKit.ts (Thai original, English translated). Posts without a known
   date carry `date: null`. Each post's `th` block holds its Thai version. */
const POSTS = [
  {
    slug: "rich-menu",
    th: {
      label: "คู่มือ",
      title: "ริชเมนู LINE OA คืออะไร ควรมีปุ่มอะไรบ้าง และทำราคาเท่าไร",
      excerpt: "ริชเมนูคือเมนูรูปภาพใต้ช่องแชต LINE OA ที่พาลูกค้าไปถูกที่ในแตะเดียว มาดูว่าร้านควรใส่ปุ่มอะไร ออกแบบยังไงให้คนกด และค่าทำเท่าไร",
      link: "ดูบริการ LINE OA",
      faq: [["ทำริชเมนู LINE ราคาเท่าไร", "ที่ Bebetter ริชเมนูอย่างเดียว ฿1,290 ต่อชุด ร้านค้าบน LINE OA พร้อมริชเมนู ฿3,900 จ่ายครั้งเดียว ส่วน AI Rich Menu Pro ฿6,900 และหน้าเพิ่มหน้าละ ฿1,900"], ["ริชเมนูกับข้อความตอบกลับอัตโนมัติต่างกันยังไง", "ข้อความตอบกลับอัตโนมัติทำงานเมื่อลูกค้าพิมพ์มาก่อน ส่วนริชเมนูอยู่ตรงหน้าลูกค้าตั้งแต่เปิดแชต แตะได้เลยโดยไม่ต้องพิมพ์ ใช้คู่กันได้ผลดีที่สุด"], ["ต้องมีร้านค้าบน LINE OA ก่อนไหม", "ไม่จำเป็น ริชเมนูใส่ใน LINE OA ที่มีอยู่แล้วได้เลย ถ้ายังไม่ได้ตั้งค่าร้านค้า มีแพ็กเกจร้านค้าพร้อมริชเมนู ฿3,900"], ["เปลี่ยนรูปหรือปุ่มทีหลังได้ไหม", "ได้ ริชเมนูเปลี่ยนได้ตลอดใน LINE Official Account Manager เช่น เปลี่ยนตามโปรโมชันแต่ละเดือน"]],
      html: `<p>ลูกค้าคนไทยทักร้านทาง LINE ก่อนช่องทางอื่นเสมอ แต่ถ้าเปิดแชตมาแล้วเจอแค่ช่องพิมพ์ข้อความ ลูกค้าต้องพิมพ์ถามเองทุกเรื่อง และแอดมินก็ต้องตอบคำถามเดิมซ้ำทั้งวัน <strong>ริชเมนู (Rich Menu)</strong> แก้ตรงนี้ได้ด้วยเมนูรูปภาพที่ลูกค้าแตะแล้วไปถูกที่ทันที</p>
<h2>ริชเมนู LINE คืออะไร</h2>
<p>ริชเมนูคือแผงรูปภาพด้านล่างของห้องแชต LINE Official Account แบ่งเป็นช่องที่กดได้ แต่ละช่องทำงานต่างกัน เช่น เปิดหน้าเว็บ ส่งข้อความให้อัตโนมัติ หรือสลับไปเมนูหน้าอื่น ลูกค้าเห็นทันทีที่เปิดแชต ไม่ต้องพิมพ์อะไรเลย</p>
<h2>ร้านควรมีปุ่มอะไรบ้าง</h2>
<p>ไม่มีสูตรเดียวที่ใช้ได้กับทุกร้าน แต่ปุ่มที่ดีมักมาจากคำถามที่แอดมินโดนถามบ่อยที่สุด ปุ่มที่ร้านส่วนใหญ่ควรมี:</p>
<ul><li><strong>สินค้าหรือเมนู</strong>: พาไปหน้าร้าน แค็ตตาล็อก หรือร้านค้าบน LINE OA</li><li><strong>สั่งซื้อหรือจอง</strong>: ทางลัดสู่การปิดการขาย</li><li><strong>โปรโมชัน</strong>: ของใหม่หรือส่วนลดเดือนนี้</li><li><strong>ราคาและค่าส่ง</strong>: คำถามที่ร้านส่วนใหญ่โดนถามบ่อยที่สุด</li><li><strong>ที่ตั้งและเวลาเปิด</strong>: แผนที่และเบอร์โทร</li><li><strong>คุยกับแอดมิน</strong>: สำหรับเรื่องที่เมนูตอบไม่ได้</li></ul>
<blockquote><p>ปุ่มที่ดีที่สุด คือคำถามที่แอดมินตอบซ้ำทุกวัน</p></blockquote>
<h2>ออกแบบยังไงให้คนกด</h2>
<ul><li><strong>ปุ่มน้อยแต่ชัด</strong>: 3–6 ปุ่มอ่านง่ายกว่าการยัดทุกอย่างลงไป</li><li><strong>ใช้คำที่ลูกค้าใช้</strong>: "สั่งเลย" หรือ "ดูราคา" เข้าใจง่ายกว่าคำทางการ</li><li><strong>ปุ่มสำคัญที่สุดต้องเด่นที่สุด</strong>: ให้ปุ่มที่พาไปขายใหญ่กว่าปุ่มอื่น</li><li><strong>ใช้สีและฟอนต์ของแบรนด์</strong>: ให้เมนูดูเป็นร้านเดียวกับเพจและหน้าร้าน</li><li><strong>เปลี่ยนตามช่วงเวลา</strong>: เมนูช่วงโปรไม่จำเป็นต้องเหมือนเมนูปกติ</li></ul>
<h2>ริชเมนูธรรมดา กับ AI Rich Menu Pro</h2>
<p>ริชเมนูธรรมดาพาลูกค้าไปยังจุดที่ตั้งไว้ เหมาะกับร้านที่คำถามไม่ซับซ้อน ส่วน <strong>AI Rich Menu Pro</strong> เป็นเมนูหลายหน้าที่พาลูกค้าไปเจอคำตอบที่ถูกต้อง เหมาะกับร้านที่มีสินค้าหรือบริการหลายแบบ และอยากให้ลูกค้าหาคำตอบเองได้ก่อนถึงมือแอดมิน ถ้าอยากให้ตอบคำถามและช่วยปิดการขายได้ด้วย ใช้คู่กับ<strong>บอทแอดมิน</strong>ที่ตอบด้วยน้ำเสียงแบรนด์คุณ</p>
<h2>ทำริชเมนู LINE ราคาเท่าไร</h2>
<p>ราคาของ Bebetter:</p>
<ul><li><strong>ริชเมนูอย่างเดียว</strong>: ฿1,290 ต่อชุด</li><li><strong>ร้านค้าบน LINE OA พร้อมริชเมนู</strong>: ฿3,900 จ่ายครั้งเดียว</li><li><strong>AI Rich Menu Pro</strong>: ฿6,900 หน้าเพิ่มหน้าละ ฿1,900</li><li><strong>บอทแอดมิน</strong> ตอบคำถามและช่วยปิดการขาย: วางขอบเขตตามงบ</li></ul>
<p>ดูรายละเอียดทั้งหมดได้ที่ <a href="services/line-oa.html">บริการ LINE OA</a> หรือ <a href="book.html?topic=line">จองคุยฟรี 15 นาที</a> เล่าให้เราฟังว่าลูกค้าถามอะไรบ่อย แล้วเราออกแบบเมนูให้ตรงกับร้านคุณ</p>
<h2>คำถามที่พบบ่อย</h2>
<h3>ทำริชเมนู LINE ราคาเท่าไร</h3><p>ที่ Bebetter ริชเมนูอย่างเดียว ฿1,290 ต่อชุด ร้านค้าบน LINE OA พร้อมริชเมนู ฿3,900 จ่ายครั้งเดียว ส่วน AI Rich Menu Pro ฿6,900 และหน้าเพิ่มหน้าละ ฿1,900</p><h3>ริชเมนูกับข้อความตอบกลับอัตโนมัติต่างกันยังไง</h3><p>ข้อความตอบกลับอัตโนมัติทำงานเมื่อลูกค้าพิมพ์มาก่อน ส่วนริชเมนูอยู่ตรงหน้าลูกค้าตั้งแต่เปิดแชต แตะได้เลยโดยไม่ต้องพิมพ์ ใช้คู่กันได้ผลดีที่สุด</p><h3>ต้องมีร้านค้าบน LINE OA ก่อนไหม</h3><p>ไม่จำเป็น ริชเมนูใส่ใน LINE OA ที่มีอยู่แล้วได้เลย ถ้ายังไม่ได้ตั้งค่าร้านค้า มีแพ็กเกจร้านค้าพร้อมริชเมนู ฿3,900</p><h3>เปลี่ยนรูปหรือปุ่มทีหลังได้ไหม</h3><p>ได้ ริชเมนูเปลี่ยนได้ตลอดใน LINE Official Account Manager เช่น เปลี่ยนตามโปรโมชันแต่ละเดือน</p>`,
    },
    kind: "guide",
    label: "guide",
    date: "2026-12-03",
    title: "What is a LINE rich menu, which buttons should it have, and what does it cost?",
    excerpt: "A rich menu is the picture menu under a LINE OA chat that gets customers to the right place in one tap. Which buttons a shop needs, how to design one people tap, and what it costs.",
    cover: {
      img: "assets/projects/richmenu-poster.jpg",
      wide: "assets/projects/richmenu-wide.jpg",
      bg: "#f8f5ec",
    },
    tint: "#d4ff94",
    link: {
      href: "services/line-oa.html",
      label: "See the LINE OA service",
    },
    faq: [["How much does a LINE rich menu cost?", "At Bebetter a rich menu on its own is ฿1,290 per set, a LINE OA storefront with a rich menu is ฿3,900 one time, and AI Rich Menu Pro is ฿6,900 with extra pages at ฿1,900 each."], ["How is a rich menu different from auto-replies?", "Auto-replies only answer once a customer has typed something. A rich menu is in front of the customer the moment the chat opens, ready to tap. They work best together."], ["Do I need a LINE OA storefront first?", "No. A rich menu goes on the LINE OA you already have. If you haven't set up a storefront yet, the storefront-plus-rich-menu package is ฿3,900."], ["Can I change the picture or buttons later?", "Yes. A rich menu can be changed any time in LINE Official Account Manager, for example to match each month's promotion."]],
    html: `<p>Thai customers message a shop on LINE before anywhere else. But if all they see is a text box, they have to type every question, and your admin answers the same ones all day. A <strong>rich menu</strong> fixes that: a picture menu customers tap to get straight to the right place.</p>
<h2>What is a LINE rich menu?</h2>
<p>A rich menu is the picture panel at the bottom of a LINE Official Account chat, split into tappable areas. Each area does something different: open a web page, send a message automatically, or switch to another menu page. Customers see it the moment they open the chat, without typing a thing.</p>
<h2>Which buttons should a shop have?</h2>
<p>There's no one recipe, but good buttons usually come from the questions your admin gets asked most. Most shops want:</p>
<ul><li><strong>Products or menu</strong>: the shop, a catalog or your LINE OA storefront</li><li><strong>Order or book</strong>: the shortcut to a sale</li><li><strong>Promotions</strong>: what's new or on offer this month</li><li><strong>Prices and delivery</strong>: the question most shops get asked most</li><li><strong>Location and hours</strong>: a map and a phone number</li><li><strong>Talk to an admin</strong>: for anything the menu can't answer</li></ul>
<blockquote><p>The best button is the question your admin answers every day.</p></blockquote>
<h2>How to design one people actually tap</h2>
<ul><li><strong>Fewer, clearer buttons</strong>: 3–6 read better than cramming everything in</li><li><strong>Use your customers' words</strong>: "Order now" or "See prices" beats formal labels</li><li><strong>Make the most important button the biggest</strong>: the one that leads to a sale</li><li><strong>Use your brand's colours and fonts</strong>: so the menu looks like the same shop as your page</li><li><strong>Change it with the season</strong>: a promo menu doesn't have to match the everyday one</li></ul>
<h2>A standard rich menu vs AI Rich Menu Pro</h2>
<p>A standard rich menu sends customers to the places you set, which suits shops with simple questions. <strong>AI Rich Menu Pro</strong> is a multi-page menu that routes customers to the right answer, which suits shops with many products or services that want customers to find answers before reaching an admin. To answer questions and help close sales too, pair it with a <strong>Bot Admin</strong> that replies in your brand's tone.</p>
<h2>How much does a LINE rich menu cost?</h2>
<p>Bebetter's prices:</p>
<ul><li><strong>A rich menu on its own</strong>: ฿1,290 per set</li><li><strong>LINE OA storefront with a rich menu</strong>: ฿3,900, one time</li><li><strong>AI Rich Menu Pro</strong>: ฿6,900, extra pages ฿1,900 each</li><li><strong>Bot Admin</strong> that answers questions and helps close sales: scoped to your budget</li></ul>
<p>See everything on the <a href="services/line-oa.html">LINE OA service page</a>, or <a href="book.html?topic=line">book a free 15-minute call</a>: tell us what customers ask most and we'll design a menu around your shop.</p>
<h2>Questions people ask</h2>
<h3>How much does a LINE rich menu cost?</h3><p>At Bebetter a rich menu on its own is ฿1,290 per set, a LINE OA storefront with a rich menu is ฿3,900 one time, and AI Rich Menu Pro is ฿6,900 with extra pages at ฿1,900 each.</p><h3>How is a rich menu different from auto-replies?</h3><p>Auto-replies only answer once a customer has typed something. A rich menu is in front of the customer the moment the chat opens, ready to tap. They work best together.</p><h3>Do I need a LINE OA storefront first?</h3><p>No. A rich menu goes on the LINE OA you already have. If you haven't set up a storefront yet, the storefront-plus-rich-menu package is ฿3,900.</p><h3>Can I change the picture or buttons later?</h3><p>Yes. A rich menu can be changed any time in LINE Official Account Manager, for example to match each month's promotion.</p>`,
  },
  {
    slug: "bkkflood",
    th: {
      label: "เปิดตัวผลิตภัณฑ์",
      title: "Bangkok Flood 2026 — ทำไมกรุงเทพฯ น้ำท่วม? ลองเล่นดูเอง",
      excerpt: "แบบจำลองกรุงเทพฯ 3 มิติ ลองปรับน้ำฝน น้ำเหนือ และน้ำทะเลหนุน แล้วดูว่าน้ำไปท่วมตรงไหน มีสถานการณ์แบบปี 2554 และเปิดปิดระบบป้องกันได้",
      link: "ลองเล่นแบบจำลอง",
      html: `<p>Bangkok Flood 2026 คือแบบจำลองกรุงเทพฯ แบบ 3 มิติที่เล่นได้บนเว็บ ไม่ต้องติดตั้งอะไร เปิดแล้วลองปรับน้ำฝน น้ำเหนือ และน้ำทะเลหนุนได้เอง แล้วดูว่าน้ำไปท่วมตรงไหน มากแค่ไหน เป็นโปรเจกต์ที่ทีมทำกันเองในแล็บ เพื่อให้เรื่องน้ำท่วมที่ฟังยาก กลายเป็นสิ่งที่ลองแล้วเข้าใจเลย</p>
<blockquote><p>อย่าเพิ่งอ่าน ลองเล่นก่อน แล้วจะเข้าใจว่าทำไมกรุงเทพฯ น้ำท่วม</p></blockquote>
<h2>น้ำ 3 น้ำ กับแผ่นดินทรุด</h2>
<p>น้ำท่วมกรุงเทพฯ ไม่ได้มาจากทางเดียว แบบจำลองแยกให้เห็นทีละสาเหตุ</p>
<ul><li><strong>น้ำฝน</strong>: เมื่อฝนตกแรงกว่าที่ท่อและคลองระบายได้ น้ำจะขังในจุดต่ำ ท่อระบายของเมืองออกแบบรับได้ราว 60 มม./ชม. และพื้นคอนกรีตทำให้น้ำซึมลงดินไม่ได้</li><li><strong>น้ำเหนือ</strong>: น้ำจากลุ่มเจ้าพระยาตอนบนไหลผ่านกรุงเทพฯ ลงทะเล ถ้าเกินราว 3,000 ลบ.ม./วินาที เริ่มอันตราย และถ้าไหลบ่ามาทางทุ่งด้านเหนือแบบปี 2554 จะท่วมจากเหนือลงใต้</li><li><strong>น้ำทะเลหนุน</strong>: ช่วงน้ำขึ้น ทะเลดันระดับน้ำในแม่น้ำให้สูงและทำให้ระบายลงทะเลช้าลง ช่วงตุลาคมถึงพฤศจิกายนหนุนสูงสุดของปี</li><li><strong>แผ่นดินทรุด</strong>: กรุงเทพฯ สูงจากระดับทะเลเพียง 0–2 เมตร พื้นที่ทรุดมากคือฝั่งตะวันออกและชายฝั่ง เขื่อนและคันกั้นน้ำทรุดตาม จึงกันน้ำได้น้อยลงเรื่อยๆ</li></ul>
<h2>ลองเล่นอะไรได้บ้าง</h2>
<h3>สถานการณ์ตัวอย่าง 6 แบบ</h3>
<p>วันปกติ · ฝนตกหนักกลางเมือง · น้ำเหนือหลาก · น้ำทะเลหนุนสูง · 3 น้ำพร้อมกัน (แบบปี 2554) · อนาคต: แผ่นดินทรุดและทะเลสูงขึ้น กดครั้งเดียว ค่าทุกตัวจะถูกตั้งให้ แล้วดูน้ำค่อยๆ เติมจนถึงจุดสมดุล</p>
<h3>ปรับเองทีละตัว</h3>
<p>ความแรงของฝน ระยะเวลาที่ฝนตก ปริมาณน้ำเหนือ ระดับน้ำทะเลหนุน และแผ่นดินทรุดที่เพิ่มขึ้น</p>
<h3>เปิดปิดระบบป้องกัน</h3>
<p>แนวเขื่อนริมเจ้าพระยา (สูงราว 2.8 เมตร) คันกั้นน้ำฝั่งตะวันออก ชายฝั่ง และรอบสุวรรณภูมิ รวมถึงสถานีสูบน้ำและอุโมงค์ระบายน้ำ ลองปิดดูแล้วจะเห็นว่าแต่ละอย่างช่วยได้แค่ไหน</p>
<h3>อ่านผลได้ทันที</h3>
<p>ระดับน้ำเจ้าพระยาที่ปากคลองตลาดเทียบกับสันเขื่อน พื้นที่น้ำท่วม พื้นที่ที่ท่วมลึกเกิน 50 ซม. และแยกให้ว่าท่วมเพราะน้ำฝนขัง น้ำล้นจากแม่น้ำ น้ำทะเล หรือน้ำเหนือไหลบ่า</p>
<p>ตัวอย่าง: ในสถานการณ์ 3 น้ำพร้อมกันแบบปี 2554 น้ำเจ้าพระยาขึ้นถึง 2.69 ม.รทก. เกือบเท่าสันเขื่อน 2.80 ม. และพื้นที่ในแบบจำลองท่วมราว 1,370 ตร.กม.</p>
<h3>ดูได้หลายมุม</h3>
<p>ภาพรวมทั้งเมือง หรือซูมไปพื้นที่ศึกษาคลองเตย–ปทุมวันที่ใช้ข้อมูลจริง สลับระหว่างภาพเมืองกับแผนที่ความสูง เปิดป้ายชื่อทั้ง 50 เขต และปักหมุดหรือหาตำแหน่งของคุณเองได้</p>
<h2>ข้อควรรู้</h2>
<p>นี่คือแบบจำลองเพื่อการศึกษา ไม่ใช่การพยากรณ์ ความสูงพื้นที่ แนวเขื่อน และตำแหน่งต่างๆ เป็นค่าประมาณจากข้อมูลสาธารณะ วิธีคำนวณคือเติมน้ำตามความสูงของพื้นที่ (bathtub) ที่ลดระดับตามระยะทาง ไม่ใช่การคำนวณการไหลจริง และความสูงของตึกขยายเกินจริงเพื่อให้เห็นชัด</p>
<h2>ลองเลย</h2>
<p>เปิดได้ทั้งบนคอมและมือถือ ใช้ฟรี เริ่มจาก "วันปกติ" แล้วค่อยๆ เพิ่มน้ำทีละตัว จะเห็นว่าน้ำ 3 น้ำมาพร้อมกันเมื่อไร เมืองถึงรับไม่ไหว</p>`,
    },
    kind: "product",
    label: "product launch",
    date: "2026-11-16",
    title: "Bangkok Flood 2026 — why does Bangkok flood? Try it yourself",
    excerpt: "A 3D model of Bangkok: turn up the rain, the river and the sea tide, and watch where the water goes. Includes a 2011-style scenario and defences you can switch off.",
    cover: {
      img: "assets/projects/bkkflood-poster.jpg",
      wide: "assets/projects/bkkflood-wide.jpg",
      bg: "#f8f5ec",
    },
    tint: "#c9d2ff",
    link: {
      href: "https://bkkflood2026.bebetter-th.com/",
      label: "Try the model",
    },
    html: `<p>Bangkok Flood 2026 is a 3D model of Bangkok that runs in your browser, nothing to install. Turn up the rain, the river flow from the north and the sea tide yourself, and watch where the water goes and how deep it gets. We built it in our lab to turn a hard-to-follow topic into something you understand by playing with it.</p>
<blockquote><p>Don't read about it yet. Play with it, and you'll see why Bangkok floods.</p></blockquote>
<h2>Three waters, and a sinking city</h2>
<p>Bangkok doesn't flood for one reason. The model lets you see each cause on its own.</p>
<ul><li><strong>Rain</strong>: when rain falls faster than pipes and canals can drain it, water pools in low spots. The city's drains are designed for about 60 mm an hour, and concrete keeps water from soaking into the ground.</li><li><strong>Water from the north</strong>: the upper Chao Phraya basin drains through Bangkok to the sea. Above roughly 3,000 m³ a second it turns dangerous, and when it spills across the northern fields, as in 2011, the city floods from north to south.</li><li><strong>Sea tide</strong>: at high tide the sea pushes the river up and slows its drainage. October to November brings the highest tides of the year.</li><li><strong>Land subsidence</strong>: Bangkok sits just 0–2 m above sea level. The east and the coast sink fastest, and walls and dikes sink with them, so they hold back less water every year.</li></ul>
<h2>What you can try</h2>
<h3>Six ready-made scenarios</h3>
<p>A normal day · Heavy rain downtown · River flood from the north · High sea tide · All three at once (2011-style) · The future: subsidence plus higher seas. One tap sets every value, then watch the water fill until it settles.</p>
<h3>Change one thing at a time</h3>
<p>Rain intensity, how long it rains, river flow from the north, the sea tide level, and extra land subsidence.</p>
<h3>Switch the defences on and off</h3>
<p>The Chao Phraya flood wall (about 2.8 m high), the eastern, coastal and Suvarnabhumi dikes, and the pumping stations and drainage tunnel. Turn one off and see how much it was doing.</p>
<h3>Read the result straight away</h3>
<p>The river level at Pak Khlong Talat against the top of the wall, the flooded area, the area under more than 50 cm of water, and a breakdown by cause: trapped rain, river overflow, sea water or river water spilling from the north.</p>
<p>For example, in the 2011-style scenario the river reaches 2.69 m against a 2.80 m wall, and about 1,370 km² of the model floods.</p>
<h3>Look from any angle</h3>
<p>See the whole city, or zoom into the Khlong Toei–Pathum Wan study area built on real data. Switch between the city view and an elevation map, show labels for all 50 districts, and drop a pin or find your own location.</p>
<h2>Good to know</h2>
<p>This is an educational model, not a forecast. Ground heights, flood walls and locations are estimates from public data. It fills water by ground height (a "bathtub" method that falls off with distance), not a real flow simulation, and building heights are exaggerated so they're easy to see.</p>
<h2>Try it</h2>
<p>Works on desktop and phone, and it's free. Start with "a normal day", then add one water at a time, and you'll see the moment all three arrive together and the city can't cope.</p>`,
  },
  {
    slug: "itsme",
    th: {
      label: "เปิดตัวผลิตภัณฑ์",
      title: "itsme. — ลิงก์เดียวที่เป็นตัวคุณจริงๆ",
      excerpt: "หน้าลิงก์ในไบโอที่ปรับแต่งได้จริง ทั้งสี ไล่เฉดสี รูป วิดีโอ เพลง และฟอนต์ 16 แบบรวมฟอนต์ไทย ใช้ฟรี และพร้อมใช้ในไม่ถึงสองนาที",
      link: "เข้าชม itsme.media",
      html: `<p>itsme. คือเครื่องมือสร้างหน้าลิงก์ในไบโอจาก Bebetter รวมทุกลิงก์ที่คุณมี ทั้งโซเชียล เพลง และวิดีโอ ไว้ในหน้าเดียว แต่งจนเป็นตัวคุณ แล้วแชร์ทั้งหมดด้วย URL เดียว</p>
<h2>ปรับแต่งอะไรได้บ้าง</h2>
<p>สี ไล่เฉดสี รูปภาพ วิดีโอ แบนเนอร์ และเพลงพื้นหลัง ฟอนต์สำหรับชื่อคุณ 16 แบบ รวมฟอนต์ไทยอย่าง Prompt, Kanit และ Sarabun</p>
<blockquote><p>ลิงก์เดียวที่เป็นตัวคุณจริงๆ</p></blockquote>
<h2>มีอะไรติดมาให้</h2>
<ul><li><strong>วิดเจ็ต</strong>: ฝัง Spotify และ YouTube ลงในหน้าได้เลย</li><li><strong>สถิติ</strong>: ยอดเข้าชมหน้าและยอดคลิกลิงก์บนแดชบอร์ด</li><li><strong>QR และ vCard</strong>: แชร์ด้วย QR code หรือให้คนบันทึกคุณลงรายชื่อติดต่อได้ทันที</li><li><strong>ล็อกอินแบบที่ชอบ</strong>: อีเมลกับรหัสผ่าน หรือ GitHub</li></ul>
<h2>ลองใช้</h2>
<p>ใช้ฟรี และตั้งค่าเสร็จในไม่ถึงสองนาที</p>`,
    },
    kind: "product",
    label: "product launch",
    date: "2026-10-19",
    title: "itsme. — one link that is actually you",
    excerpt: "A link-in-bio page you can really customise: colours, gradients, images, video, music and 16 fonts including Thai. Free, and live in under two minutes.",
    cover: { img: "assets/projects/itsme-card.jpg", wide: "assets/projects/itsme-wide.jpg", bg: "#f8f5ec" },
    tint: "#e6c9ff",
    link: { href: "https://itsme.media/", label: "Visit itsme.media" },
    html: `<p>itsme. is a link-in-bio builder from Bebetter. Put every link you have, socials, music, video, on a single page, style it until it looks like you, and share the whole thing with one URL.</p>
<h2>What you can change</h2>
<p>Colours, gradients, images, video, banners and background music. Sixteen fonts for your name, Thai faces among them (Prompt, Kanit, Sarabun).</p>
<blockquote><p>One link that is actually you.</p></blockquote>
<h2>What is built in</h2>
<ul><li><strong>Widgets</strong>: embed Spotify and YouTube straight into the page.</li><li><strong>Analytics</strong>: page views and link clicks on a dashboard.</li><li><strong>QR and vCard</strong>: share by QR code, or let people save you straight to their contacts.</li><li><strong>Sign in your way</strong>: email and password, or GitHub.</li></ul>
<h2>Try it</h2>
<p>Free, and set up in under two minutes.</p>`,
  },
  {
    slug: "ghozt",
    th: {
      label: "เปิดตัวผลิตภัณฑ์",
      title: "Ghozt — Dynamic Island สำหรับ Claude Code บน Mac",
      excerpt: "Ghozt เปลี่ยนรอยบากบนจอ MacBook ให้เป็นแถบสถานะของ Claude Code สั่งงานแล้วไปทำอย่างอื่นได้เลย รอยบากจะบอกเมื่อถึงคิวคุณ",
      link: "ดาวน์โหลด Ghozt",
      html: `<p>Ghozt เปลี่ยนรอยบากบนจอ MacBook ให้เป็นแถบสถานะของ Claude Code สั่งงานแล้วไปทำอย่างอื่นได้เลย รอยบากจะบอกเมื่องานเสร็จหรือเมื่อต้องการคุณ ไม่ต้องสลับหน้าต่างไปมา</p>
<h2>รอยบากบอกอะไรบ้าง</h2>
<ul><li><strong>งานที่กำลังทำ</strong>: ผีตัวเล็กเดินอยู่ข้างรอยบากพร้อมตัวจับเวลา ถ้าเปิดหลายงานจะนับงานที่ยังไม่เสร็จนานที่สุด</li><li><strong>งานเบื้องหลัง</strong>: ตัวเลขสีฟ้าแปลว่ายังมี agent หรือคำสั่ง shell ทำงานอยู่ คำว่า "เสร็จ" จึงหมายถึงเสร็จจริงๆ</li><li><strong>เสร็จแล้ว และแก้อะไรไปบ้าง</strong>: ขึ้นเครื่องหมายถูกเมื่องานเสร็จ พร้อมจำนวนไฟล์ที่ถูกแก้</li><li><strong>อนุญาตหรือปฏิเสธจากรอยบาก</strong>: ตอบคำขอสิทธิ์ได้โดยไม่ต้องกลับไปที่ Terminal</li><li><strong>ติดตามโควตา</strong>: ใช้ไปเท่าไรแล้วในรอบ 5 ชั่วโมงและ 7 วัน พร้อมเวลารีเซ็ตและการเตือนก่อนเต็ม (Pro / Max)</li><li><strong>ถามด่วน</strong>: กด Ctrl-Option-Space จากแอปไหนก็ได้ พิมพ์คำถามสั้นๆ แล้วอ่านคำตอบบนรอยบาก</li><li><strong>กระโดดไปที่เซสชัน</strong>: ผีหนึ่งตัวต่อหนึ่งเซสชัน ทั้งใน Terminal, Ghostty, iTerm และ VS Code คลิกที่ผีเพื่อสลับไปแท็บนั้น</li></ul>
<blockquote><p>สั่งงานแล้วเดินไปทำอย่างอื่นได้เลย รอยบากจะบอกเอง</p></blockquote>
<h2>ติดตั้ง</h2>
<p>ใช้ฟรี รองรับทั้ง Apple Silicon และ Intel ติดตั้งด้วยคำสั่งเดียวใน Terminal หรือดาวน์โหลดไฟล์ .dmg ข้อมูลของคุณอยู่ในเครื่องคุณเท่านั้น</p>`,
    },
    kind: "product",
    label: "product launch",
    date: "2026-10-19",
    title: "Ghozt — a Dynamic Island for Claude Code on your Mac",
    excerpt: "Ghozt turns the notch on your MacBook into a status bar for Claude Code. Start a task, go do something else, and the notch tells you when it needs you.",
    cover: { img: "assets/projects/ghozt-card.jpg", bg: "#f8f5ec" },
    tint: "#9fb3ff",
    link: { href: "https://ghozt.vercel.app/", label: "Get Ghozt" },
    html: `<p>Ghozt turns the notch on your MacBook into a status bar for Claude Code. Start a task, go do something else, and the notch tells you when it has finished or when it needs you. No window switching.</p>
<h2>What the notch shows</h2>
<ul><li><strong>Work in progress</strong>: a small ghost walks beside the notch with a running timer. With several tasks open it counts the longest one still unfinished.</li><li><strong>Background work</strong>: a blue number means an agent or shell command is still running, so "done" means actually done.</li><li><strong>Done, and what changed</strong>: a checkmark when the task finishes, plus how many files were edited.</li><li><strong>Allow or deny from the notch</strong>: answer permission prompts without going back to Terminal.</li><li><strong>Limit tracking</strong>: how much of the 5-hour and 7-day window you have used, with reset times and a warning before you hit it (Pro / Max).</li><li><strong>Quick ask</strong>: press Ctrl-Option-Space from any app, type a short question, read the answer on the notch.</li><li><strong>Jump to a session</strong>: one ghost per session across Terminal, Ghostty, iTerm and VS Code. Click a ghost to switch to that tab.</li></ul>
<blockquote><p>Start a task, walk away. The notch will tell you.</p></blockquote>
<h2>Install</h2>
<p>Free, on Apple Silicon and Intel. One command in Terminal, or download the .dmg. Your data stays on your machine.</p>`,
  },
  {
    slug: "publio",
    hidden: true, // paused: publio is off the site for now
    th: {
      label: "เปิดตัวผลิตภัณฑ์",
      title: "publio — คอนเทนต์ของร้านคุณ เขียน ออกแบบ และโพสต์ให้ครบ",
      excerpt: "publio เรียนรู้แบรนด์คุณ เขียนแคปชันไทยในน้ำเสียงคุณ สร้างภาพจากรูปสินค้าจริง และโพสต์เมื่อคุณอนุมัติ",
      link: "นัดดูเดโม 15 นาที",
      html: `<p>publio เรียนรู้แบรนด์คุณ เขียนแคปชันไทยในน้ำเสียงคุณ สร้างภาพจากรูปสินค้าจริงของคุณ และโพสต์ลงช่องทางต่างๆ เมื่อคุณอนุมัติ ทีมเราดูแลให้ คุณแค่ตรวจแล้วกดตกลง</p>
<blockquote><p>ไม่ใช่ AI ทั่วไปที่รู้ทุกอย่างบนอินเทอร์เน็ต แต่เป็น AI ที่รู้จักร้านคุณ</p></blockquote>
<h2>ปัญหาที่เจอ</h2>
<p>เจ้าของร้านเสียเวลากับคอนเทนต์ราว 5 ชั่วโมงต่อสัปดาห์ ส่วนใหญ่คือคืนวันอาทิตย์ จ้างฟรีแลนซ์ก็ตก ฿8,000 ต่อเดือนต่อแพลตฟอร์ม แถมโทนยังเพี้ยน AI ทั่วไปเขียนแคปชันได้ แต่ไม่รู้จักสินค้าหรือแบรนด์คุณ</p>
<p>สิ่งที่ต้องการจริงๆ ไม่ใช่คอนเทนต์ที่มากขึ้น แต่คือ <strong>คอนเทนต์ที่เป็นของคุณ สม่ำเสมอ โดยไม่ต้องเสียวันหยุด</strong></p>
<h2>ทำงานยังไง</h2>
<ol><li><strong>ตั้งค่าแบรนด์ครั้งเดียว</strong> น้ำเสียง คำที่ห้ามใช้ สไตล์ภาพ โลโก้ และสินค้าพร้อมรูปจริง ผู้ช่วยจะร่างให้จากโพสต์เก่าๆ ของเพจคุณ</li><li><strong>เขียนบรีฟบรรทัดเดียว</strong> เช่น "โปรโมตชาลาเต้ตัวใหม่" แล้วกด Generate</li><li><strong>ตรวจในราว 60 วินาที</strong> ได้แคปชันภาษาไทยเต็มๆ พร้อมภาพที่สร้างจากรูปสินค้าจริงของคุณ</li><li><strong>อนุมัติ</strong> publio โพสต์ตามเวลาที่ตั้งไว้ ไม่มีอะไรขึ้นโดยที่คุณไม่อนุมัติ</li></ol>
<h2>มีอะไรข้างใน</h2>
<h3>Brand DNA</h3><p>น้ำเสียง คำที่ชอบและคำต้องห้าม สไตล์ภาพ สี โลโก้ และแค็ตตาล็อกสินค้า ถูกใส่ในทุกคำสั่งของ AI ผลลัพธ์จึงฟังเหมือนคุณ ไม่ใช่หุ่นยนต์</p>
<h3>ปฏิทินที่ลากได้</h3><p>เห็นทั้งเดือนในหน้าเดียว แยกสีตามสถานะ ลากโพสต์ไปวันอื่นได้ในครั้งเดียว</p>
<h3>แคปชันที่คิดเป็นภาษาไทย</h3><p>ภาษาไทยที่เป็นธรรมชาติ ตามสไตล์โซเชียลไทย ไม่ใช่แปลจากภาษาอังกฤษ ได้ทั้งพาดหัว เนื้อหา และคำชวนในครั้งเดียว</p>
<h3>ภาพจากสินค้าจริง</h3><p>ใช้รูปสินค้าจริงของคุณเป็นฐาน publio จัดแสงและฉากให้เข้ากับแบรนด์ ลูกค้าจึงจำได้ว่ากำลังซื้ออะไร</p>
<h2>เหมาะกับใคร</h2>
<p><strong>เจ้าของ SME</strong> ที่ขายผ่าน Facebook, Instagram และ LINE OA มีสินค้า 1–20 รายการ และไม่มีทีมการตลาด <strong>เอเจนซีและฟรีแลนซ์</strong> ที่ดูแลลูกค้า 2–10 แบรนด์ และอยากได้แดชบอร์ดเดียวสำหรับทุกคน</p>`,
    },
    kind: "product",
    label: "product launch",
    date: "2026-09-03",
    title: "publio — your shop's content, written, designed and posted",
    excerpt: "publio learns your brand, writes Thai captions in your voice, builds images from your real product photos, and posts once you approve.",
    cover: { img: "assets/projects/publio-poster.jpg", bg: "#f8f5ec" },
    tint: "#c9d2ff",
    link: { href: "index.html#contact", label: "Book a 15-minute demo" },
    html: `<p>publio learns your brand, writes Thai captions in your voice, creates images from your real product photos, and posts to your channels once you approve. Our team runs it for you, so you just review and say yes.</p>
<blockquote><p>Not a generic AI that knows the internet. An AI that knows your shop.</p></blockquote>
<h2>The problem</h2>
<p>Shop owners lose about 5 hours a week to content, usually on Sunday night. Hiring a freelancer costs ฿8,000 a month per platform and the tone still drifts. Generic AI can write a caption, but it doesn't know your products or your brand.</p>
<p>The real need isn't more content. It's <strong>your content, consistently, without giving up your weekends.</strong></p>
<h2>How it works</h2>
<ol><li><strong>Set up your brand once.</strong> Your voice, words to avoid, image style, logo, and products with real photos. A helper drafts it from your page's past posts.</li><li><strong>Write a one-line brief.</strong> For example "Promote the new tea latte", then hit Generate.</li><li><strong>Review in about 60 seconds.</strong> You get a full Thai caption plus an image based on your real product photo.</li><li><strong>Approve.</strong> publio posts it at the scheduled time. Nothing goes live without your approval.</li></ol>
<h2>What's inside</h2>
<h3>Brand DNA</h3><p>Voice, preferred and banned words, image style, colors, logo, and product catalog go into every AI instruction. It sounds like you, not a robot.</p>
<h3>A calendar you can drag</h3><p>See the whole month at once, color-coded by status. Drag a post to another day in one move.</p>
<h3>Captions that think in Thai</h3><p>Natural Thai that follows Thai social conventions, not translated English. Headline, body, and call to action in one go.</p>
<h3>Images from your real products</h3><p>Your actual product photo is the base. publio sets the lighting and scene to match your brand, so customers recognize what they're buying.</p>
<h2>Who it's for</h2>
<p><strong>SME owners</strong> selling through Facebook, Instagram, and LINE OA with 1–20 products and no marketing team. <strong>Agencies and freelancers</strong> managing 2–10 client brands who want one dashboard for everyone.</p>`,
  },
  {
    slug: "free-kit",
    th: {
      label: "ชุดฟรี",
      title: "ทำคลิปแอนิเมชันให้ร้านคุณ แค่คุยกับ Claude ทีละคำถาม",
      excerpt: "ชุดฟรีจาก BeBetter: วิธีเดียวกับที่เราใช้ทำคลิปแมวและคลิปซูชิแซลมอน ตั้งแต่ยังไม่รู้จะเล่าอะไร จนได้บท สตอรีบอร์ด และไฟล์ไปทำคลิปต่อ",
      link: "รับชุดด้วย LINE",
      html: `<p>วิธีเดียวกับที่ BeBetter ใช้ทำคลิปแมวและคลิปซูชิแซลมอน ตั้งแต่ยังไม่รู้จะเล่าอะไร จนได้บท สตอรีบอร์ด และไฟล์ไปทำคลิปต่อ <strong>ไม่ต้องเขียนโค้ด ไม่ต้องตัดต่อเป็น</strong></p>
<blockquote><p>แจกฟรี ไม่มีเงื่อนไขซื้อ</p></blockquote>
<h2>ได้อะไรบ้าง</h2>
<ul><li>บทคลิปที่ Claude ช่วยคิดกับคุณทีละคำถาม ทุกข้อมีตัวเลือกให้กด</li><li>สตอรีบอร์ดทีละช็อต บอกขนาดภาพ การเคลื่อนกล้อง และเสียง</li><li>ไฟล์สำหรับเอาไปทำคลิปต่อ</li></ul>
<h2>คำถามที่ถามบ่อย</h2>
<h3>ต้องเขียนโค้ดเป็นไหม</h3><p>ไม่ต้อง Claude พาทำทีละคำถาม ทุกข้อมีตัวเลือกให้กด</p>
<h3>ทำไมต้องล็อกอินด้วย LINE</h3><p>เพื่อส่งลิงก์ดาวน์โหลดและอัปเดตชุดให้คุณในแชท และให้คุณขอความช่วยเหลือได้ในที่เดียว</p>
<h3>ไม่มี LINE ทำยังไง</h3><p>ทิ้งอีเมลไว้ เราจะแจ้งเมื่อเปิดทางอีเมลและชุดภาษาอังกฤษ</p>
<h3>เก็บข้อมูลอะไรของฉันบ้าง</h3><p>ชื่อ LINE ประเภทธุรกิจ และมาจากช่องทางไหน เพื่อส่งชุดและตอบคำถาม ขอลบได้ทุกเมื่อ</p>
<p>ล็อกอินด้วย LINE แล้วแอด BeBetter เป็นเพื่อน ดาวน์โหลดได้ทันที</p>`,
    },
    kind: "free",
    label: "free kit",
    date: null,
    title: "Make an animated clip for your shop, one question at a time with Claude",
    excerpt: "A free kit from BeBetter: the same method we used for our cat clip and our salmon-sushi clip, from no idea at all to a script, a storyboard and files to finish the clip.",
    cover: { img: "assets/projects/freekit-poster.jpg", bg: "#f8f5ec" },
    tint: "#ffb899",
    link: { href: "index.html#contact", label: "Get the kit on LINE" },
    html: `<p>The same method BeBetter used to make our cat clip and our salmon-sushi clip, from not knowing what story to tell to a script, a storyboard and files you can finish the clip with. <strong>No coding, no editing skills needed.</strong></p>
<blockquote><p>Free. Nothing to buy.</p></blockquote>
<h2>What you get</h2>
<ul><li>A clip script you work out with Claude one question at a time, with options to tap for every answer</li><li>A shot-by-shot storyboard with shot size, camera move and sound</li><li>Files to take into making the clip</li></ul>
<h2>Questions people ask</h2>
<h3>Do I need to know how to code?</h3><p>No. Claude walks you through one question at a time, and every question has options to tap.</p>
<h3>Why log in with LINE?</h3><p>So we can send the download link and kit updates to your chat, and you can ask for help in one place.</p>
<h3>No LINE?</h3><p>Leave your email and we'll tell you when email access and the English kit are ready.</p>
<h3>What data do you keep?</h3><p>Your LINE name, your type of business and where you came from, to send the kit and answer questions. Ask us to delete it any time.</p>
<p>Log in with LINE and add BeBetter as a friend to download straight away.</p>`,
  },
  {
    slug: "get-found",
    th: {
      label: "คู่มือ",
      title: "ให้ทั้งคนและ AI หาคุณเจอ: SEO, AEO และ Google Business",
      excerpt: "วันนี้ลูกค้าถามทั้ง Google และ ChatGPT มาดูว่าสามอย่างนี้ทำหน้าที่อะไร และธุรกิจเล็กๆ ควรเริ่มจากอันไหน",
      link: "ดูบริการ",
      html: `<p>เมื่อก่อนการถูกค้นเจอหมายถึงเรื่องเดียว คือติดอันดับบน Google แต่ทุกวันนี้ลูกค้ายังถามผู้ช่วย AI ด้วยว่าควรไปร้านไหน มีสามส่วนที่ต้องดูแล และแต่ละส่วนทำหน้าที่ต่างกัน</p>
<h2>SEO: ติดอันดับบน Google</h2>
<p>SEO ช่วยให้เว็บไซต์และบทความของคุณติดอันดับบน Google คนที่ค้นหาสิ่งที่คุณขายจะเจอหน้าของคุณ ไม่ใช่ของคู่แข่ง</p>
<h2>AEO: ให้ AI แนะนำคุณ</h2>
<p>AEO หรือ Answer Engine Optimization ทำให้ ChatGPT และผู้ช่วย AI อื่นๆ แนะนำธุรกิจคุณ เวลาลูกค้าถามหาคำแนะนำ</p>
<blockquote><p>ให้ทั้งคนและ AI หาคุณเจอ</p></blockquote>
<h2>Google Business: ดูดีบนแผนที่</h2>
<p>Google Business ช่วยให้ข้อมูลร้าน โพสต์ และรีวิวของคุณดูดีอยู่เสมอ ซึ่งมักเป็นสิ่งแรกที่ลูกค้าแถวนั้นเห็น</p>
<h2>เริ่มจากตรงไหนดี</h2>
<p>ถ้าคุณมีหน้าร้านที่ลูกค้าเดินเข้ามา เริ่มจาก Google Business ก่อน ถ้าขายออนไลน์ SEO กับ AEO ทำคู่กันได้ผลดีที่สุด ยังไม่แน่ใจ? นัดคุยฟรี 15 นาที แล้วเราจะบอกตรงๆ ว่าอะไรคุ้มที่จะทำก่อน</p>`,
    },
    kind: "guide",
    label: "guide",
    date: null,
    title: "Get found by people and by AI: SEO, AEO and Google Business",
    excerpt: "Customers now ask Google and ChatGPT. Here is what each of the three does, and which one a small business should start with.",
    cover: { img: "assets/projects/getfound-poster.jpg", bg: "#f8f5ec" },
    tint: "#bdeee8",
    link: { href: "index.html#services", label: "See the service" },
    html: `<p>Getting found used to mean one thing: ranking on Google. Today your customers also ask AI assistants which shop to visit. There are three pieces to keep in shape, and they do different jobs.</p>
<h2>SEO: rank on Google</h2>
<p>SEO keeps your website and articles ranking on Google, so people who search for what you sell land on your page and not a competitor's.</p>
<h2>AEO: get recommended by AI</h2>
<p>AEO, Answer Engine Optimization, makes ChatGPT and other AI assistants recommend your business when customers ask them for a suggestion.</p>
<blockquote><p>Get found, by people and by AI.</p></blockquote>
<h2>Google Business: look sharp on the map</h2>
<p>Google Business keeps your listing, posts and reviews looking sharp, which is often the first thing a nearby customer sees.</p>
<h2>Where to start</h2>
<p>If you have a shop people visit, start with your Google Business listing. If you sell online, SEO and AEO work best together. Not sure? Book a free 15-minute call and we'll tell you honestly what is worth doing first.</p>`,
  },
  {
    slug: "line-oa",
    th: {
      label: "คู่มือ",
      title: "LINE OA ที่ลูกค้าใช้จริง",
      excerpt: "ร้านค้า ริชเมนู แชตบอต และระบบสั่งซื้อ สิ่งที่เราสร้างบน LINE API และค่าใช้จ่ายของแต่ละแบบ",
      link: "ดูบริการ",
      html: `<p>สำหรับธุรกิจไทยจำนวนมาก LINE คือที่ที่ลูกค้าอยู่แล้ว เราพัฒนาบน LINE API ทั้งแชตบอต ริชเมนู ระบบสั่งซื้อ และการแจ้งเตือนที่ลูกค้าใช้งานจริง</p>
<h2>สิ่งที่เราตั้งค่าให้</h2>
<ul><li><strong>ร้านค้าบน LINE OA</strong>: ฿2,900 ครั้งเดียว</li><li><strong>LINE OA พร้อมริชเมนู</strong>: ฿3,900 ครั้งเดียว</li><li><strong>ริชเมนูอย่างเดียว</strong>: ฿1,290 ต่อชุด</li><li><strong>AI Rich Menu Pro</strong>: ฿6,900 หน้าเพิ่มหน้าละ ฿1,900 เมนูที่พาลูกค้าไปเจอคำตอบที่ถูกต้อง</li></ul>
<blockquote><p>ออเดอร์ ลีด และรายงาน ที่เดินเองได้</p></blockquote>
<h2>ระบบเบื้องหลัง</h2>
<p>LINE มักเป็นประตูหน้าร้าน เบื้องหลังเราเชื่อมเครื่องมือของคุณด้วยระบบอัตโนมัติ ให้ออเดอร์ ลีด และรายงานเดินเองได้ แทนที่จะต้องคัดลอกด้วยมือ ไม่ว่างานเล็กหรือใหญ่ เราวางขอบเขตตามงบของคุณและส่งงานไว</p>`,
    },
    kind: "guide",
    label: "guide",
    date: null,
    title: "A LINE OA your customers actually use",
    excerpt: "Storefronts, rich menus, chatbots and order flows: what we build on the LINE API, and what each setup costs.",
    cover: { img: "assets/projects/line-poster.jpg", bg: "#f8f5ec" },
    tint: "#d4ff94",
    link: { href: "index.html#services", label: "See the service" },
    html: `<p>For a lot of Thai businesses, LINE is where customers already are. We develop on the LINE API: chatbots, rich menus, order flows and notifications your customers actually use.</p>
<h2>What we set up</h2>
<ul><li><strong>LINE OA storefront</strong>: ฿2,900, one time.</li><li><strong>LINE OA with a Rich Menu</strong>: ฿3,900, one time.</li><li><strong>A Rich Menu on its own</strong>: ฿1,290 per set.</li><li><strong>AI Rich Menu Pro</strong>: ฿6,900, with extra pages at ฿1,900 each. Menus that route customers to the right answer.</li></ul>
<blockquote><p>Orders, leads and reports that move by themselves.</p></blockquote>
<h2>The plumbing behind it</h2>
<p>LINE is often the front door. Behind it we connect your tools with automations, so orders, leads and reports move by themselves instead of being copied by hand. Whatever the size, we scope it to your budget and ship fast.</p>`,
  },
  {
    slug: "how-we-work",
    th: {
      label: "บันทึกจากทีม",
      title: "ทำงานกับเรามีขั้นตอนยังไง ตั้งแต่คุยทาง Google Meet จนถึงดูแลระบบ",
      excerpt: "4 ขั้นตอน ได้ใบเสนอราคาภายใน 3 วัน และไม่มีเซอร์ไพรส์เรื่องเวลาหรือค่าใช้จ่าย",
      link: "เริ่มโปรเจกต์",
      html: `<p>Bebetter คือดิจิทัลเอเจนซีในกรุงเทพฯ เริ่มต้นในปี 2026 ด้วยความคิดเดียว: งานดิจิทัลดีๆ ไม่ควรแพงเกินเอื้อม นี่คือหน้าตาของการทำงานกับเรา</p>
<h2>4 ขั้นตอน</h2>
<ol><li><strong>คุยทาง Google Meet</strong> คุณเล่าเคสให้ฟัง เราถามถึงปัญหา</li><li><strong>วิธีแก้และ mock-up</strong> เรากลับมาพร้อมข้อเสนอที่คุณเห็นภาพได้ ไม่ใช่แค่อ่าน</li><li><strong>ระยะเวลาและค่าใช้จ่าย</strong> ตกลงกันทั้งสองเรื่องก่อนเริ่มสร้าง ไม่มีเซอร์ไพรส์</li><li><strong>ส่งมอบ แล้วดูแลต่อ</strong> เราส่งงาน แล้วอยู่ดูแลให้ระบบทำงานต่อไป</li></ol>
<p>ใบเสนอราคาจะกลับไปถึงคุณภายใน 3 วันหลังคุยกัน</p>
<blockquote><p>เราฟังก่อน แล้วค่อยออกแบบวิธีแก้ให้เข้ากับวิธีทำงานจริงของคุณ</p></blockquote>
<h2>ใครเป็นคนทำ</h2>
<p>เราเป็นทีมเล็กๆ แบ่งเป็นสามฝ่าย ฝ่ายการตลาดวางแผนแคมเปญ ฝ่ายคอนเทนต์เขียน ถ่าย และออกแบบ ส่วนฝ่าย Dev สร้างระบบเบื้องหลังทั้งหมด เราทำงานตรงไปตรงมาและรวดเร็ว ทำให้ใช้ง่าย และปรับตามคุณ ไม่ใช่ให้คุณมาปรับตามเรา</p>
<h2>สองเรื่องที่เราใส่ใจ</h2>
<p><strong>ราคา</strong>: เราคุมค่าใช้จ่ายให้ต่ำและส่งต่อความคุ้มค่านั้นให้คุณ ร้านเล็กจึงใช้เครื่องมือแบบเดียวกับแบรนด์ใหญ่ได้ <strong>การปรับให้เข้ากับคุณ</strong>: ไม่มีอะไรที่นี่เป็นสูตรเดียวใช้ทุกร้าน</p>`,
    },
    kind: "studio",
    label: "studio notes",
    date: null,
    title: "How a project with us goes, from Google Meet call to maintenance",
    excerpt: "Four steps, a quote within three days, and no surprises on timeline or cost.",
    cover: { img: "assets/projects/howwework-poster.jpg", bg: "#f8f5ec" },
    tint: "#ffe08a",
    link: { href: "index.html#contact", label: "Start a project" },
    html: `<p>Bebetter is a digital agency in Bangkok, started in 2026 with one idea: good digital work shouldn't cost a fortune. Here is what working with us looks like.</p>
<h2>Four steps</h2>
<ol><li><strong>Google Meet call.</strong> You show us the case, we ask about the problem.</li><li><strong>Solution and mock-up.</strong> We come back with a proposal you can see, not just read.</li><li><strong>Timeline and cost.</strong> We agree on both before anything gets built. No surprises.</li><li><strong>Delivery, then maintenance.</strong> We ship, then stay on to keep it running.</li></ol>
<p>A quote comes back within 3 days of the call.</p>
<blockquote><p>We listen first, then shape the solution around how you actually work.</p></blockquote>
<h2>Who does the work</h2>
<p>We're a small team in three parts: Marketing plans your campaigns, Content writes, shoots and designs, and Dev builds the systems behind it all. We work straightforward and fast, keep things easy to use, and adapt to you, not the other way around.</p>
<h2>Two things we care about</h2>
<p><strong>Price</strong>: we keep our overhead low and pass it on, so a small shop can afford the same tools a big brand uses. <strong>Customization</strong>: nothing here is one-size-fits-all.</p>`,
  },
];
