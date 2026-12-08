# 03. Market and competitors

What already exists, who sells it, and which earlier versions of this idea were dropped and why. Arabic text is quoted from [IDEA.md](../../IDEA.md).

## ما هو موجود اليوم

| الجهة | ما تقدمه | ما يعنيه لـ«ميزان» | المصدر |
| --- | --- | --- | --- |
| AT&T Guarantee | تعويض تلقائي منذ 2025 بنظام بنته الشركة لنفسها، ويستثني مسبق الدفع. قاعدته 60 دقيقة و8 أبراج | التلقائية ممكنة عمليًا. لم نجد مورّدًا يبيعها منتجًا جاهزًا | [AT&T](https://www.att.com/why-att/guarantee/) |
| Ooredoo قطر | نظام تعويض منشور | لا يصح الادعاء بأن لا أحد يعوّض | [Ooredoo](https://www.ooredoo.qa/web/wp-content/uploads/2026/03/Ooredoos-MSA-amended-Compensation-Scheme.pdf) |
| stc | 3 أيام مجانية لمتضرري قطع كيبل شمال الرياض (أكتوبر 2025)، مبادرة لا قاعدة | التعويض موجود لكنه غير منتظم | [عكاظ](https://www.okaz.com.sa/news/local/2217310) |
| Jio (الهند) | يومان إضافيان تلقائيًا للأرقام المتأثرة | تمديد الصلاحية التلقائي ممكن | [Business Today](https://www.businesstoday.in/technology/story/jio-offers-two-days-of-free-calls-and-data-to-users-check-if-you-are-eligible-321763-2022-02-07) |
| Calix (مورّد) | إبلاغ استباقي: اتصل بالدعم 4% ممن وصلتهم الرسالة مقابل 33% ممن لم تصلهم، على 99 مشتركًا | مؤشر لا حقيقة، ومصدره مورّد | [Calix](https://www.calix.com/blog/2024/11/transform-network-outage-management.html) |
| Huawei SmartCare، Ericsson Expert Analytics، ونحو عشرة مورّدين | ربط العطل بالعملاء وتوقع المغادرة. برنامج تجربة العملاء عند stc يعمل بـ Huawei SmartCare منذ 2019 | لا نعرضه ابتكارًا، بل نعيد استخدامه | [TM Forum](https://inform.tmforum.org/research-and-analysis/case-studies/stc-rapidly-adapts-to-deliver-new-normal-digital-experience/)، [Ericsson](https://www.ericsson.com/en/portfolio/cloud-software-and-services/business-and-operations-support-systems/data-and-analytics/expert-analytics) |
| BT Broadband Backup | شبكة احتياطية تلقائية وقت العطل | تحتاج مشغّلًا يملك الشبكتين، خارج نطاقنا | [BT](https://www.bt.com/help/broadband/learn-about-broadband/bt-halo/learn-about-broadband-backup) |
| MEF 168 | معيار يقر بأن تقارير أرصدة مستوى الخدمة «عملية يدوية في معظم شركات الاتصالات» | فجوة في التوثيق وسجل التدقيق | [MEF 168](https://www.mplify.net/resources/mef-168-sla-reporting-business-requirements-and-use-cases/) |

ما لم نجده: مورّد يبيع حساب الاستحقاق وتوثيقه منتجًا، أو تجميد صلاحية مسبق الدفع في السعودية، أو شهادة انقطاع رسمية من مشغّل. «لم نجد» لا تعني «لا يوجد» (انظر [05-risks-and-unknowns.md](05-risks-and-unknowns.md)).

## عيوب الأفكار السابقة ولماذا هذه النسخة أفضل

كل فكرة سابقة سقطت على شرط واحد على الأقل من ثلاثة: أن تنفع العميل، وألا تخسّر المشغّل، وألا تكون موجودة أصلًا.

| الفكرة | عيبها | الدليل |
| --- | --- | --- |
| «مستحق» (الاسم السابق للفكرة): تسوية + رصيد ولاء 20 أو 40 ريالًا لكل متضرر | تكلفة تتضخم مع حجم العطل. مثال توضيحي: 300 ألف مشترك × 20.83 ريالًا = 6.25 مليون ريال لعطل واحد. والسقف السنوي المقترح (40 ألف ريال) يكفي نحو 2,000 عميل فقط | حساب من أرقام العرض نفسه |
| الادعاء بأن لا أحد يعوّض تلقائيًا | غير صحيح، ويُسقط المصداقية أمام محكّم من القطاع | [AT&T Guarantee](https://www.att.com/why-att/guarantee/)، [نظام Ooredoo قطر](https://www.ooredoo.qa/web/wp-content/uploads/2026/03/Ooredoos-MSA-amended-Compensation-Scheme.pdf)، [تعويض stc في أكتوبر 2025](https://www.okaz.com.sa/news/local/2217310) |
| رصيد الولاء لمن خطر مغادرته مرتفع فقط | الاستهداف بخطر المغادرة أضعف من الاستهداف بمن يتجاوب، والعرض الاستباقي قد يرفع المغادرة: 10% لمن وصلهم العرض مقابل 6% لمن لم يصلهم | [Ascarza 2018](https://www.ama.org/press-releases/eva-ascarza-receives-2023-weitz-winer-odell-award-for-retention-futility/)، [تجربة ميدانية على مشغّل](https://business.columbia.edu/faculty/research/perils-proactive-churn-prevention-using-plan-recommendations-evidence-field) |
| بيانات مجانية بدل النقد | العميل يراها بلا قيمة لأنها لا تكلف الشركة شيئًا. Optus منحت 200GB فقوبلت بالسخرية، ويوم البيانات المجانية عند Telstra أثقل الشبكة | [Optus](https://www.albanyadvertiser.com.au/business/optus-customers-blast-token-compensation-after-nationwide-outage-c-12504059)، [Telstra](https://thenewdaily.com.au/life/2016/04/03/telstras-free-data-day-failed-spectacularly) |
| تسوية نسبية صغيرة تُقدَّم على أنها «تعويض» | 0.83 ريال عن 4 ساعات تُفهم إهانة. O2 و KDDI تعرضتا للسخرية على مبالغ مشابهة، والمشاركون في البحث البريطاني وصفوا العروض الصغيرة بأنها «مهينة» | [O2](https://blog.moneysavingexpert.com/news/2018/12/o2-announces-customer-compensation-after-data-outage-)، [KDDI](https://soranews24.com/2022/08/01/major-telecom-company-to-give-200-yen-apology-payouts-to-35m-people/amp/)، [بحث CCP](https://www.communicationsconsumerpanel.org.uk/downloads/ccp-consumer-experiences-during-network-outages---findings-report-by-savanta---final-v2.pdf) |
| ربط العطل بالعملاء وتوقع المغادرة كابتكار | موجود ويبيعه نحو عشرة مورّدين، وبرنامج تجربة العملاء عند stc يعمل بـ Huawei SmartCare منذ 2019 | [دراسة حالة TM Forum](https://inform.tmforum.org/research-and-analysis/case-studies/stc-rapidly-adapts-to-deliver-new-normal-digital-experience/)، [Ericsson Expert Analytics](https://www.ericsson.com/en/portfolio/cloud-software-and-services/business-and-operations-support-systems/data-and-analytics/expert-analytics) |
| شبكة احتياطية تلقائية وقت العطل | موجودة كمنتجات في الخارج، وتحتاج مشغّلًا يملك الشبكتين الثابتة والمتنقلة ويربط حسابات العميل بينهما | [BT Broadband Backup](https://www.bt.com/help/broadband/learn-about-broadband/bt-halo/learn-about-broadband-backup) |
| «وَصْل»: إصلاح شرائح الزوار المعطلة | نسبة الشرائح التي تتعطل غير منشورة، والسوق موسمي عبر البعثات. الفريق لم يُقبل بها، وسبب الرفض غير معروف | — |

النسخة المعتمدة تأخذ من كل ما سبق ما صمد أمام الأدلة:

- **من «مستحق» (الاسم السابق للفكرة):** الأساس النظامي (البندان 14 و29)، ومبدأ أن الشركة تؤدي ما عليها قبل أن يُطلب.
- **من البحث:** المعلومة قبل المال، والتلقائية قبل حجم المبلغ، والتوثيق الذي لا يملكه المشغّل اليوم.
- **ما خرج منها:** الرصيد النقدي لكل متضرر، وتوقع المغادرة كأساس للصرف.
