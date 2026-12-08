# 02. Regulation

What the CST user-rights regulations say about outages, what the operators' terms add, and how other regulators handle the same problem. Arabic text is quoted from [IDEA.md](../../IDEA.md).

## تنظيمات هيئة الاتصالات والفضاء والتقنية

[تنظيمات حماية حقوق المستخدمين](https://www.stc.com.sa/content/dam/corporatesite/common/regulations-protection-rights.pdf) الصادرة عن هيئة الاتصالات والفضاء والتقنية تنص على ثلاثة أمور:

- **البند 14-1:** لا تُحتسب رسوم خلال فترة العطل.
- **البند 14-3:** بعد أن يبلّغ المستخدم، تصله رسالة فيها رقم البلاغ ووقت الإصلاح المتوقع ومبلغ التسوية «إن وجد».
- **البند 29-2:** تسوية المقابل المالي للخدمة عند الانقطاع.

النص لا يحدد معادلة ولا حدًّا أدنى للمدة، ولا يلزم بأن تكون التسوية تلقائية.

ما يعنيه ذلك لـ«ميزان»: الالتزام قائم في البند 14-1 والبند 29-2، فالنظام لا ينشئ مستحقات جديدة. المعادلة قرار المشغّل والهيئة، والنظام ينفذ القاعدة التي يختارونها (انظر `src/core/rules/default.json`).

## ما تقوله شروط المشغّل

- شروط stc للأفراد تقول إن التسوية «وفق آلية التسوية المطبقة في الشركة»، والشكوى خلال 60 يومًا ([شروط stc](https://www.stc.com.sa/ar/content-page/termsandconditions.html)).
- عقود المشغّلين تستثني الطقس وقطع الطرف الثالث، وهذه أكثر الأسباب شيوعًا. شمولها قرار المشغّل، والنظام ينفذ ما يقرره.

## رقابة الهيئة

- الهيئة [ترتّب المشغّلين علنًا](https://www.cst.gov.sa/-/media/7B83009598CF4AA082E80EB8900DFD04.ashx) حسب الشكاوى المصعّدة إليها (مؤشر تجربة المستخدمين CX Index 2025). المعدل يتراوح بين 2 و231 لكل 100 ألف اشتراك، وأغلب المشغّلين بين 2 و33.
- قرارات «قطوعات الكيابل» ارتفعت من 307 في 2024 إلى 385 في 2025، وهي أكبر بند في القرارات (تقريرا لجان النظر في مخالفات نظام الاتصالات 2024 و2025، ملفات PDF لدى الفريق).
- [البيئة التنظيمية التجريبية للهيئة](https://www.cst.gov.sa/en/media-center/news/N2025070300): دفعتها الثالثة فتحت التسجيل في يوليو 2025، وأكمل 15 منتجًا الدفعة الثانية. هذا أول طريق مقترح للبيع (انظر [04-business-model.md](04-business-model.md)).

## سابقة محلية من قطاع آخر

- يوليو 2026: السعودية للكهرباء أعلنت تعويض المستحقين تلقائيًا ([سبق](https://sabq.org/article/y6maqwj)).

## جهات تنظيمية خارج السعودية

| الجهة | ما تلزم به | المصدر |
| --- | --- | --- |
| ACMA (أستراليا) | الإبلاغ عن الانقطاعات الكبرى | [ACMA](https://www.acma.gov.au/articles/2024-11/new-telco-industry-rules-major-outages) |
| TRAI (الهند) | تمديد الصلاحية عن أيام الانقطاع ابتداءً من يناير 2027 | [Deccan Chronicle](https://www.deccanchronicle.com/nation/trai-mandates-telecom-companies-to-offer-rebates-compensate-subscribers-for-network-outages-2009774) |
| ICASA (جنوب أفريقيا) | تمديد الصلاحية | [ITWeb](https://www.itweb.co.za/article/icasa-moves-to-curb-data-expiry-exploitation/JN1gP7OAJKYqjL6m) |
| NCC (نيجيريا) | إطار لتعويض المستهلكين | [NCC](https://ncc.gov.ng/faqs/framework-compensation-consumers) |
| Ooredoo قطر | نظام تعويض منشور | [Ooredoo](https://www.ooredoo.qa/web/wp-content/uploads/2026/03/Ooredoos-MSA-amended-Compensation-Scheme.pdf) |

الكهرباء محليًا، والهند ونيجيريا وجنوب أفريقيا خارجيًا، انتقلت إلى التعويض التلقائي أو تمديد الصلاحية. هذا سبب «الجاهزية للإلزام» في نموذج العمل.
