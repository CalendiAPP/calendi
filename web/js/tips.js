// ═══ کلندی — نکتهٔ کارآفرینیِ روز (v0.7.3) ═══
// برای هر روزِ تقویم یک نکتهٔ کارآفرینیِ کوتاه و کاربردی؛
// نگاشتِ قطعیِ روز → نکته با «jdn mod 60»، پس هر روز نکته‌ای
// پایدار و متفاوت است و سال‌ها تکرارِ روزانه نمی‌شود.

const TIPS = [
  { fa: "کوچک شروع کن، ولی بزرگ فکر کن؛ نسخهٔ اولِ هر کسب‌وکار قرار نیست بی‌نقص باشد — قرار است یاد بگیرد.", en: "Start small, think big. Your first version isn’t meant to be perfect — it’s meant to learn." },
  { fa: "قبل از ساختنِ محصول، با ده مشتریِ بالقوه حرف بزن؛ ده گفت‌وگو از ده ماهِ کدنویسی ارزان‌تر است.", en: "Talk to ten potential customers before building anything; ten conversations are cheaper than ten months of coding." },
  { fa: "بهترین ایده، ایده‌ای است که مسئلهٔ خودت را حل می‌کند — تو اولین کاربرِ صادقِ آن خواهی بود.", en: "The best ideas solve your own problem — you’ll be its most honest first user." },
  { fa: "MVP یعنی «کم‌ترین چیزی که ارزشِ یادگیری دارد»، نه «بدترین محصولِ ممکن».", en: "An MVP is the smallest thing that still teaches you something — not the worst possible product." },
  { fa: "اگر کسی محصولت را نخرید، دلیلش را بپرس؛ «نه»ی مشتری نقشهٔ گنجِ بهبود است.", en: "When someone doesn’t buy, ask why. A customer’s “no” is a treasure map for improvement." },
  { fa: "بازارِ کوچکِ تشنه بهتر از بازارِ بزرگِ بی‌تفاوت است؛ اول غولِ کوچهٔ خودت شو.", en: "A hungry niche beats an indifferent mass market. First become the giant of your own alley." },
  { fa: "مشتری محصول نمی‌خرد؛ نتیجه می‌خرد. «ساعت» نمی‌فروش، «به‌موقع رسیدن» بفروش.", en: "Customers don’t buy products, they buy outcomes. Don’t sell a clock — sell being on time." },
  { fa: "رقبا را مطالعه کن نه برای تقلید، بلکه برای یافتنِ حفره‌ای که کسی پرش نکرده.", en: "Study competitors not to copy, but to find the gap nobody has filled." },
  { fa: "قیمت‌گذاری از محاسبهٔ هزینه شروع نمی‌شود؛ از ارزشِ ذهنیِ مشتری شروع می‌شود.", en: "Pricing doesn’t start from your costs; it starts from the value in the customer’s mind." },
  { fa: "تیمِ کوچکِ متعهد از تیمِ بزرگِ بی‌انگیزه جلوتر است؛ در استخدام، عاشق بودن مهم‌تر از رزومه است.", en: "A small committed team beats a large unmotivated one. In hiring, passion outweighs the résumé." },
  { fa: "فروش را برون‌سپار نکن؛ بنیان‌گذارِ اولین فروشندهٔ شرکت است و هیچ‌کس این‌قدر داستانِ محصول را نمی‌داند.", en: "Don’t outsource sales too early. The founder is the first salesperson — nobody knows the story better." },
  { fa: "فیدبک را هدیه بگیر، حتی تلخش را؛ مشتریِ عصبانی، مشاورِ رایگانِ توست.", en: "Treat feedback as a gift — even the bitter kind. An angry customer is your free consultant." },
  { fa: "داستانِ برند بگو، نه مشخصاتِ فنی؛ آدم‌ها داستان به یاد می‌آورند، جدول نه.", en: "Tell your brand story, not the spec sheet. People remember stories, not tables." },
  { fa: "اولین مشتریِ پرداخت‌کننده، تولدِ واقعیِ کسب‌وکار است؛ اولین درآمد را جشن بگیر.", en: "The first paying customer is your business’s real birthday. Celebrate the first revenue." },
  { fa: "مسئله را طوری تعریف کن که قابلِ حل باشد؛ نصفِ نوآوری در تعریفِ درستِ مسئله است.", en: "Define the problem so it becomes solvable. Half of innovation is framing the problem right." },
  { fa: "سرعتِ یادگیری مهم‌تر از سرعتِ اجراست؛ شرکتی که سریع‌تر یاد بگیرد، برندهٔ بازار است.", en: "Learning speed beats execution speed. The company that learns faster wins the market." },
  { fa: "کاری کن که مشتری درباره‌ات تعریف کند؛ تبلیغِ دهان‌به‌دهان، ارزان‌ترین موتورِ رشد است.", en: "Make customers talk about you. Word of mouth is the cheapest growth engine." },
  { fa: "قبل از مقیاس‌پذیری، تکرارپذیری بساز؛ فرآیندی که یک‌بار کار می‌کند را میلیون‌بار نخر.", en: "Build repeatability before scalability. Don’t scale a process that worked only once." },
  { fa: "ریسک را کوچک و زود بگیر؛ آزمایشِ ارزانِ امروز از بحرانِ گرانِ فردا بهتر است.", en: "Take risks small and early. A cheap experiment today beats an expensive crisis tomorrow." },
  { fa: "روی مشتریِ فعلیِ راضی متمرکز شو؛ حفظِ یک مشتری از جذبِ پنج مشتریِ جدید ارزان‌تر است.", en: "Focus on delighting existing customers. Keeping one costs less than winning five new ones." },
  { fa: "رقابت نکن، متمایز شو؛ در جنگِ قیمتی تنها برنده، مشتری است — و آن هم موقت.", en: "Don’t compete, differentiate. In price wars the only winner is the customer — and only briefly." },
  { fa: "آمار را بپرس: چه چیزی را باید بدانم که تصمیمم را عوض کند؟ سنجهٔ بی‌تصمیم، بازیچه است.", en: "Ask your metrics: what would change my decision? A metric that changes nothing is a toy." },
  { fa: "هم‌بنیان‌گذار را مثل ازدواج انتخاب کن؛ سه سالِ سختِ پیشِ رو، رابطه را محک می‌زند.", en: "Choose a co-founder like a marriage. Three hard years ahead will test the relationship." },
  { fa: "زمانِ بنیان‌گذار گران‌ترین منابعِ شرکت است؛ هر «بله»ی جدید، صد «نه» لازم دارد.", en: "Founder time is the company’s priciest resource. Every new “yes” demands a hundred “no”s." },
  { fa: "واحدِ اقتصادیِ کسب‌وکارت را بشناس؛ اگر سودِ هر مشتری را ندانی، سودِ کل هم نمی‌دانی.", en: "Know your unit economics. If you don’t know the profit per customer, you don’t know anything." },
  { fa: "محصول را نه برای همه، که برای کسی بساز؛ «برای همه» یعنی «برای هیچ‌کس».", en: "Build for someone, not for everyone. “For everyone” means “for no one”." },
  { fa: "شکست‌ها را مستند کن؛ دفترچهٔ درس‌های آموخته، دفترچهٔ چکِ نسخهٔ بعدی است.", en: "Document your failures. Your lessons-learned notebook is the checklist for your next venture." },
  { fa: "شراکت را روی کاغذ بیاور؛ دوستیِ شفاهی در سخت‌ترین روز محک می‌خورد.", en: "Put partnerships on paper. Verbal friendship gets tested on the hardest day." },
  { fa: "جریانِ نقد را هر هفته ببین؛ شرکت‌ها کم از «سودِ روی کاغذ» می‌میرند و زیاد از «بی‌پولیِ واقعی».", en: "Watch your cash flow weekly. Companies rarely die from paper losses — they die from real illiquidity." },
  { fa: "به‌جای «چه چیزی می‌توانم بفروشم؟» بپرس «چه دردی را می‌توانم کم کنم؟».", en: "Instead of “what can I sell?” ask “what pain can I reduce?”" },
  { fa: "نسخهٔ بعدی را با سه مشتریِ وفادار طراحی کن، نه با سه هیئت‌مدیرهٔ خیالی.", en: "Design the next version with three loyal customers, not an imaginary boardroom." },
  { fa: "برند یعنی «آنچه در غیابت درباره‌ت می‌گویند»؛ هر تعاملِ کوچک، آجری در آن دیوار است.", en: "A brand is what people say about you when you’re absent. Every small interaction is a brick in that wall." },
  { fa: "اگر ایده‌ات را در یک جمله نتوانی بگویی، هنوز خودت هم آن را نفهمیده‌ای.", en: "If you can’t state your idea in one sentence, you don’t understand it yet yourself." },
  { fa: "هوشمندانه کپی کن، خلاقانه بهبود بده؛ چرخ را دوباره اختراع نکن، جاده‌اش را عوض کن.", en: "Copy smartly, improve creatively. Don’t reinvent the wheel — change the road it travels." },
  { fa: "مشتریِ ناراضی که می‌ماند و گله می‌کند، از مشتریِ ساکت که می‌رود ارزشمندتر است.", en: "A complaining customer who stays is worth more than a silent one who leaves." },
  { fa: "روی جریانِ درآمدِ تکرارشونده سرمایه‌گذار باش؛ درآمدِ یک‌باره، حقوقِ ماهانه ندارد.", en: "Build toward recurring revenue. One-off sales don’t pay a monthly salary." },
  { fa: "فرصت‌ها با «بعداً می‌آید» پاسخ نمی‌دهند؛ بازاری که امروز داغ است، فردا متعلق به دیگری است.", en: "Opportunities don’t wait for “later”. A market hot today belongs to someone else tomorrow." },
  { fa: "شبکه‌سازی یعنی «قبل از نیاز گره زدن»؛ کارتِ ویزیت را وقتی بده که چیزی نمی‌خواهی.", en: "Networking means tying knots before you need them. Give your card when you want nothing." },
  { fa: "برای مشتریِ درست، درستِ مشتری باش؛ صادق‌ترین مزیتِ رقابتیِ بلندمدت، اعتماد است.", en: "Be right for the right customer. Trust is the most durable long-term competitive edge." },
  { fa: "ایده ارزان است، اجرا گران؛ تیمی که «شروع می‌کند و تمام می‌کند» از تیمِ ایده‌پرداز جلوتر است.", en: "Ideas are cheap, execution is expensive. Teams that start and finish outrun idea teams." },
  { fa: "هر شکست یک فرضیهٔ اشتباه را حذف می‌کند؛ علمی شکست بخور، سریع‌تر بپیچ.", en: "Each failure deletes a wrong hypothesis. Fail scientifically, pivot faster." },
  { fa: "چشمِ رقیب را به بازارِ جدیدی بدوز که او هنوز «کوچک» می‌بیند و تو «سریال» می‌بینی.", en: "Point your compass at markets rivals still call “too small” — that’s where the series begins." },
  { fa: "قیمتِ ارزان، وعدهٔ بی‌کیفیت است؛ اگر فقط با ارزانی می‌فروشی، روزی ارزان‌تر از تو می‌آیند.", en: "Cheap pricing promises cheap quality. If price is your only edge, someone cheaper will come." },
  { fa: "مطلبِ آموزشیِ رایگان بساز؛ اعتمادی که با دانشِ رایگان می‌سازی، بعداً فروش می‌شود.", en: "Publish free educational content. Trust built with free knowledge converts to sales later." },
  { fa: "کاربرِ فعالِ روزانه را بشمار، نه دانلودِ کلی؛ آمارِ غیرواقعی، تصمیمِ غیرواقعی می‌سازد.", en: "Count daily active users, not total downloads. Vanity metrics breed vanity decisions." },
  { fa: "هر محصول قرار نیست نامِ فاخرِ برند داشته باشد؛ گاهی اسمِ ساده و بامزه در ذهن مشتری بیشتر می‌ماند.", en: "Not every product needs a fancy name; a simple, playful one often sticks better." },
  { fa: "پلتفرم شو وقتی اجتماع داری؛ اول ابزارِ مفید بساز، بعد اجازه بده دیگران رویش بکارند.", en: "Become a platform after you have a community. First build a useful tool, then let others build on it." },
  { fa: "قرارداد را قبل از اختلاف بنویس؛ وقتی همه چیز خوب است، مذاکرهٔ آسان است و وقتی بد، دیر است.", en: "Write the contract before the conflict. Negotiating is easy when things are good — and too late when they’re not." },
  { fa: "بگذار مشتری نسخهٔ اول را «کافی» ببیند؛ کمال‌گراییِ پنهان، دشمنِ خاموشِ عرضه است.", en: "Let customers find v1 “good enough”. Hidden perfectionism is the silent enemy of shipping." },
  { fa: "مقیاسِ موفقیت را خودت تعریف کن؛ زندگی‌ای که فقط شاخص دارد، بی‌نسیم می‌شود.", en: "Define success yourself. A life made only of metrics loses its breeze." },
  { fa: "مسیرِ ارزانِ یادگیری: پروژه‌ای کوچک بساز که پولِ کمی می‌خواهد و درسِ زیادی دارد.", en: "The cheapest learning path: build a small project that costs little and teaches a lot." },
  { fa: "از مشتری بپرس «آخرین‌بار چه چیزی شما را عصبانی کرد؟» — خشم، دردِ واقعی را لو می‌دهد.", en: "Ask customers: “What last made you furious?” Anger reveals the real pain." },
  { fa: "وظیفه‌ای که از آن می‌ترسی، معمولاً مهم‌ترین وظیفهٔ روزِ توست؛ اول آن را تمام کن.", en: "The task you fear is usually the most important one of your day. Finish it first." },
  { fa: "مزیتِ داده بساز: هر تعاملِ کوچک با مشتری، آجری در خندقِ رقابتیِ توست.", en: "Build a data advantage. Every small interaction is a brick in your competitive moat." },
  { fa: "بنیان‌گذارِ تنهایی که می‌سوزد، شرکتی ندارد که بسوزد؛ خواب و ورزش، داراییِ کسب‌وکارند.", en: "A burned-out founder has no company to burn. Sleep and exercise are business assets." },
  { fa: "در سختی، هزینه را نصف نکن که ارزش را دو برابر کن؛ مشتری برای ارزش می‌ماند نه تخفیف.", en: "In hard times, don’t halve costs — double value. Customers stay for value, not discounts." },
  { fa: "هر «نه»ی که می‌شنوی، یک قدم به «بله»ی بعدی نزدیک‌تری؛ فروش، بازیِ آمارِ صبورانه است.", en: "Every “no” is one step closer to the next “yes”. Sales is a patient numbers game." },
  { fa: "روایتِ موفقیت‌های کوچک را با تیم بگو؛ جشنِ کوچکِ هفتگی، سوختِ فصلیِ بزرگ می‌سازد.", en: "Narrate small wins to your team. Small weekly celebrations fuel the big quarterly push." },
  { fa: "به ایده‌های نیمه‌کاره اتاقِ سرد بده؛ بعضی ایده‌ها فقط به زمان نیاز دارند، نه به تلاشِ بیشتر.", en: "Give half-formed ideas a cold room. Some ideas need time, not more effort." },
  { fa: "مشتری را قبل از محصول بشناس؛ نقشهٔ راه را بازار می‌کشد، نه اتاقِ جلسات.", en: "Know the customer before the product. The market draws the roadmap, not the meeting room." },
];

/** نکتهٔ قطعیِ روز: jdn → یکی از نکته‌ها (هر ۶۰ روز چرخه) */
export function tipForJdn(jdn, lang = "fa") {
  const i = ((jdn % TIPS.length) + TIPS.length) % TIPS.length;
  const tip = TIPS[i];
  return lang === "en" ? tip.en : tip.fa;
}

export const TIPS_COUNT = TIPS.length;
