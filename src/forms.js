// The Word files. Each is one table or a few paragraphs, and the parts that do not apply to the entity are left out.
import { docx, writer } from './docx.js';

export const FORMS = ['policy', 'consent', 'record', 'dpia', 'interest', 'processor', 'transfer', 'requests', 'notice', 'people'];
export const formName = (kind, lang) => `sa-pdpl-${kind}-${lang}.docx`;

const BASIS_AR = '☐ موافقة صاحبها  ☐ مصلحة متحققة له  ☐ نظام آخر أو اتفاق سابق  ☐ أغراض أمنية أو قضائية لجهة عامة  ☐ مصلحة مشروعة';
const BASIS_EN = '☐ Consent  ☐ Actual interest of the data subject  ☐ Another law or an earlier agreement  ☐ Security or judicial purposes of a public entity  ☐ Legitimate interest';
const CHECK_AR = 'مسودة للمراجعة القانونية قبل استخدامها'; const CHECK_EN = 'A draft for legal review before it is used';
const own = (ar) => (ar ? 'وليس نموذجا صادرا عن سدايا' : 'It is not a form of SDAIA');

const T = {
  notice: {
    ar: { title: 'إشعار بحادثة تسرب بيانات شخصية', foot: `نموذج مبني على المادة 24 من اللائحة التنفيذية، ${own(1)}`, to: 'إلى الهيئة السعودية للبيانات والذكاء الاصطناعي', lead: 'نشعركم بحادثة تسرب بيانات شخصية لدينا، وتفاصيلها كما نعرفها وقت كتابة هذا الإشعار، ونقدم ما يستجد في أقرب وقت مع مبررات التأخير.',
      rows: ['جهة التحكم', 'وقت العلم بالحادثة', 'وقت إرسال الإشعار'], cols: ['المعلومة', 'التفاصيل', 'اللائحة'],
      body: [['nature', '24 (1) أ', 'وصف الحادثة ووقتها وكيف وقعت'], ['data', '24 (1) ب', 'نوع البيانات الشخصية'], ['people', '24 (1) ب', 'فئات أصحاب البيانات وأعدادهم'], ['effects', '24 (1) ج', 'المخاطر ومستوى الأثر الفعلي أو المحتمل'], ['measures', '24 (1) ج', 'الإجراءات والتدابير المتخذة'], ['next', '24 (1) ج', 'التدابير المستقبلية لمنع التكرار'], ['told', '24 (1) د', 'إشعار أصحاب البيانات'], ['contact', '24 (1) هـ', 'بيانات التواصل']],
      told: ['☐ أشعروا  ☐ سيشعرون بتاريخ ........  ☐ لا يلزم، والسبب ........', '☒ أشعروا'], sign: 'التوقيع', by: ['الاسم والصفة', 'التوقيع', 'التاريخ والوقت'] },
    en: { title: 'Notice of a personal data breach', foot: `A form based on article 24 of the Implementing Regulation. ${own(0)}`, to: 'To the Saudi Data and AI Authority', lead: 'We notify you of a breach of personal data we hold. The details are what we know at the time of writing. We will send what we learn later as soon as possible, with the reasons for the delay.',
      rows: ['Controller', 'Time we learned of the breach', 'Time this notice was sent'], cols: ['Information', 'Details', 'Regulation'],
      body: [['nature', '24 (1) a', 'What happened, when and how'], ['data', '24 (1) b', 'Type of personal data'], ['people', '24 (1) b', 'Categories and number of data subjects'], ['effects', '24 (1) c', 'Risks, and actual or possible level of impact'], ['measures', '24 (1) c', 'Actions and measures taken'], ['next', '24 (1) c', 'Future measures to prevent a repeat'], ['told', '24 (1) d', 'Notice to data subjects'], ['contact', '24 (1) e', 'Contact details']],
      told: ['☐ Notified  ☐ To be notified on ........  ☐ Not required, because ........', '☒ Notified'], sign: 'Signature', by: ['Name and position', 'Signature', 'Date and time'] },
  },
  people: {
    ar: { title: 'إشعار لأصحاب البيانات بتسرب بياناتهم', foot: 'نص مبني على المادة 24 (5) من اللائحة التنفيذية، ويراجع قبل إرساله', hi: 'عزيزنا صاحب البيانات', parts: [['nature', 'ما حدث', '[صف الحادثة بلغة بسيطة، ومتى وقعت، وما البيانات التي شملتها]'], ['effects', 'ما قد يترتب عليها', '[المخاطر المحتملة على صاحب البيانات]'], ['measures', 'ما فعلناه', '[التدابير المتخذة لمنع المخاطر أو الحد منها]'], ['advice', 'ما ننصحك به', '[مثل تغيير كلمة المرور والحذر من الرسائل والمكالمات التي تطلب رموز التحقق]'], ['contact', 'كيف تتواصل معنا', '[اسم مسؤول حماية البيانات وبريده وهاتفه]']] },
    en: { title: 'Notice to data subjects of a breach of their data', foot: 'A text based on article 24 (5) of the Implementing Regulation. Review it before sending', hi: 'Dear data subject,', parts: [['nature', 'What happened', '[Describe the breach in simple words, when it happened and which data it covered]'], ['effects', 'What it may lead to', '[Possible risks to the data subject]'], ['measures', 'What we have done', '[Measures taken to prevent or reduce the risks]'], ['advice', 'What we advise you to do', '[Such as changing your password, and being careful of messages and calls that ask for verification codes]'], ['contact', 'How to reach us', '[Name, email and phone of the data protection officer]']] },
  },
  record: {
    ar: { title: 'سجل نشاط معالجة', foot: `نموذج مبني على المادة 33 من اللائحة التنفيذية، ${own(1)}`, lead: 'صفحة لكل نشاط معالجة، مثل التوظيف أو المبيعات أو كاميرات المراقبة، ويحفظ السجل طوال النشاط و5 سنوات بعد انتهائه.', cols: ['المعلومة', 'المرجع', 'تعبأ هنا'],
      body: [['نشاط المعالجة', '', ''], ['جهة التحكم وبيانات التواصل', 'اللائحة 33 (5) أ', '@'], ['مسؤول حماية البيانات', 'اللائحة 33 (5) ب', ''], ['أغراض المعالجة', 'اللائحة 33 (5) ج', ''], ['المسوغ النظامي', 'النظام 5، 6', BASIS_AR], ['فئات البيانات', 'اللائحة 33 (5) د', ''], ['فئات أصحاب البيانات', 'اللائحة 33 (5) د', ''], ['بيانات حساسة', 'النظام 1', '☐ نعم  ☐ لا'], ['مصدر البيانات', 'النظام 10', '☐ من صاحبها  ☐ من غيره، وهو ........'], ['مدة الاحتفاظ بكل فئة', 'اللائحة 33 (5) هـ', ''], ['من يفصح لهم عنها', 'اللائحة 33 (5) و', ''], ['النقل إلى خارج المملكة ومسوغه والمستلم', 'اللائحة 33 (5) ز', ''], ['وسائل الحماية', 'اللائحة 33 (5) ح', ''], ['تاريخ بدء النشاط وانتهائه', 'اللائحة 33 (1)', ''], ['تاريخ آخر تحديث', 'اللائحة 33 (3)', '']] },
    en: { title: 'Record of a processing activity', foot: `A form based on article 33 of the Implementing Regulation. ${own(0)}`, lead: 'One page for each processing activity, such as hiring, sales or surveillance cameras. The record is kept for as long as the activity lasts and 5 years after it ends.', cols: ['Information', 'Reference', 'Fill in'],
      body: [['Processing activity', '', ''], ['Controller and contact details', 'Regulation 33 (5) a', '@'], ['Data protection officer', 'Regulation 33 (5) b', ''], ['Purposes of processing', 'Regulation 33 (5) c', ''], ['Legal basis', 'Law 5, 6', BASIS_EN], ['Categories of data', 'Regulation 33 (5) d', ''], ['Categories of data subjects', 'Regulation 33 (5) d', ''], ['Sensitive data', 'Law 1', '☐ Yes  ☐ No'], ['Source of the data', 'Law 10', '☐ The data subject  ☐ Someone else, namely ........'], ['Retention period of each category', 'Regulation 33 (5) e', ''], ['Who it is disclosed to', 'Regulation 33 (5) f', ''], ['Transfer outside the Kingdom, its basis and the recipient', 'Regulation 33 (5) g', ''], ['Protection measures', 'Regulation 33 (5) h', ''], ['Dates the activity started and ended', 'Regulation 33 (1)', ''], ['Last updated', 'Regulation 33 (3)', '']] },
  },
  policy: {
    ar: { title: 'سياسة الخصوصية', foot: CHECK_AR, lead: 'أكمل ما بين القوسين، ثم احذف هذا السطر وجدول المراجع في آخر الملف قبل النشر.',
      parts: [
        ['من نحن', 'النظام 13، اللائحة 4 (1)', '@، [العنوان]، وتصل إلينا بشأن بياناتك عبر [البريد أو الهاتف]، ومسؤول حماية البيانات لدينا هو [الاسم وبيانات التواصل إن وجد].'],
        ['ما نجمعه وكيف', 'النظام 12', 'نجمع [الاسم ورقم الهاتف والبريد وغيرها] عبر [الموقع أو التطبيق أو النموذج]، ونبين في كل نموذج ما هو إلزامي منها وما هو اختياري وأثر عدم تقديمه.'],
        ['لماذا نستخدمها', 'النظام 5، 6، 12', 'نستخدم بياناتك في [الأغراض]، ومسوغنا النظامي في ذلك [موافقتك أو اتفاق أنت طرف فيه أو نظام آخر أو مصلحة مشروعة].'],
        ['بيانات من مصادر أخرى', 'النظام 10، اللائحة 4 (3)', 'نحصل على [فئات البيانات] من [المصدر]، ونبلغك بذلك خلال 30 يوما من تلقيها.', ['indirect']],
        ['البيانات الحساسة', 'اللائحة 4 (5)، 11 (2)', 'نجمع [نوع البيانات الحساسة] بموافقتك الصريحة، ونحميها عبر [التدابير].', ['sensitive', 'health']],
        ['القرارات الآلية', 'اللائحة 4 (5)', 'نستخدم معالجة آلية في [القرار]، و[تبنى القرارات عليها بالكامل أو يراجعها موظف].', ['watch']],
        ['ناقصو الأهلية', 'اللائحة 13', 'لا نعالج بيانات ناقص الأهلية إلا بموافقة وليه الشرعي بعد التحقق من ولايته عبر [الطريقة].', ['minors']],
        ['من نفصح لهم عنها', 'النظام 13، 15', 'نفصح عن بياناتك لـ [الجهات أو فئاتها] بغرض [الغرض]، وبالحد الأدنى اللازم له.'],
        ['نقلها إلى خارج المملكة', 'النظام 13، 29', 'ننقل بياناتك إلى [الدولة] بغرض [الغرض]، وبضمان [البنود التعاقدية القياسية أو غيرها].', ['abroad']],
        ['التسويق', 'النظام 25، 26', 'نرسل إليك المواد التسويقية بعد موافقتك، وتستطيع إيقافها متى شئت ومن دون مقابل عبر [الطريقة].', ['market']],
        ['كم نحتفظ بها', 'النظام 18، اللائحة 4 (1)', 'نحتفظ ببياناتك مدة [المدة أو معيار حسابها]، ثم نتلفها هي ونسخها الاحتياطية، إلا ما يلزمنا نظام بالاحتفاظ به.'],
        ['حقوقك', 'النظام 4، اللائحة 3', 'لك أن تعلم بمسوغ جمع بياناتك وغرضه، وأن تصل إليها وتحصل على نسخة منها، وتطلب تصحيحها أو إتلافها، وتعدل عن موافقتك، وقدم طلبك عبر [الطريقة] ونرد عليه خلال 30 يوما.'],
        ['الشكوى', 'النظام 34، اللائحة 37', 'إذا لم نعالج طلبك فلك أن تتقدم بشكوى إلى الهيئة السعودية للبيانات والذكاء الاصطناعي خلال 90 يوما من الحادثة أو من علمك بها.'],
      ], refs: 'مرجع كل فقرة، للمراجعة الداخلية', cols: ['الفقرة', 'المرجع'] },
    en: { title: 'Privacy policy', foot: CHECK_EN, lead: 'Complete the text in brackets. Delete this line and the table of references at the end before you publish.',
      parts: [
        ['Who we are', 'Law 13, Regulation 4 (1)', '@, [address]. Reach us about your data at [email or phone]. Our data protection officer is [name and contact details, if there is one].'],
        ['What we collect and how', 'Law 12', 'We collect [name, phone number, email and others] through [the website, app or form]. Each form shows what is mandatory, what is optional and what happens if you do not provide it.'],
        ['Why we use it', 'Law 5, 6, 12', 'We use your data for [purposes]. Our legal basis is [your consent, an agreement you are party to, another law or a legitimate interest].'],
        ['Data from other sources', 'Law 10, Regulation 4 (3)', 'We get [categories of data] from [source], and tell you within 30 days of receiving it.', ['indirect']],
        ['Sensitive data', 'Regulation 4 (5), 11 (2)', 'We collect [type of sensitive data] with your explicit consent, and protect it with [measures].', ['sensitive', 'health']],
        ['Automated decisions', 'Regulation 4 (5)', 'We use automated processing for [decision]. [The decision rests entirely on it, or an employee reviews it].', ['watch']],
        ['People without full legal capacity', 'Regulation 13', 'We process their data only with the consent of their legal guardian, after verifying the guardianship through [method].', ['minors']],
        ['Who we disclose it to', 'Law 13, 15', 'We disclose your data to [entities or their categories] for [purpose], and only the minimum it needs.'],
        ['Transfers outside the Kingdom', 'Law 13, 29', 'We transfer your data to [country] for [purpose], under [standard contractual clauses or another safeguard].', ['abroad']],
        ['Marketing', 'Law 25, 26', 'We send you marketing after you agree. You can stop it at any time and free of charge through [method].', ['market']],
        ['How long we keep it', 'Law 18, Regulation 4 (1)', 'We keep your data for [period, or how it is worked out]. We then destroy it and its backups, except what a law requires us to keep.'],
        ['Your rights', 'Law 4, Regulation 3', 'You can know the basis and purpose of collecting your data, access it and get a copy, ask us to correct or destroy it, and withdraw your consent. Send your request through [method] and we answer within 30 days.'],
        ['Complaints', 'Law 34, Regulation 37', 'If we do not settle your request, you can complain to the Saudi Data and AI Authority within 90 days of the incident or of learning about it.'],
      ], refs: 'Reference of each section, for internal review', cols: ['Section', 'Reference'] },
  },
  consent: {
    ar: { title: 'موافقة على معالجة البيانات الشخصية', foot: CHECK_AR, facts: ['جهة التحكم', 'البيانات المطلوبة', 'مدة الاحتفاظ'], q: 'أوافق على كل غرض أختاره مما يلي', no: 'المرجع',
      yes: [['اللائحة 11 (1)', '☐ معالجة بياناتي المذكورة لغرض [الغرض الأول].'], ['اللائحة 11 (1)', '☐ معالجتها لغرض [الغرض الثاني].'], ['اللائحة 11 (2)', '☐ أوافق صراحة على معالجة بياناتي الحساسة أو الائتمانية، وهي [البيانات].', ['sensitive', 'health', 'credit']], ['اللائحة 11 (2)', '☐ أوافق صراحة على اتخاذ قرارات مبنية بالكامل على معالجة آلية في [القرار].', ['watch']], ['اللائحة 29', '☐ تلقي المواد التسويقية عبر [الوسيلة].', ['market']]],
      out: 'أستطيع العدول عن موافقتي في أي وقت عبر [الطريقة]، ولا يؤثر ذلك في ما تمت معالجته قبل العدول.', sign: 'صاحب البيانات', ward: 'الولي الشرعي، إذا كان صاحب البيانات ناقص الأهلية أو عديمها', by: ['الاسم', 'التوقيع', 'التاريخ والوقت', 'وسيلة الموافقة'] },
    en: { title: 'Consent to process personal data', foot: CHECK_EN, facts: ['Controller', 'Data requested', 'Retention period'], q: 'I agree to each purpose I tick below', no: 'Reference',
      yes: [['Regulation 11 (1)', '☐ Processing my data listed above for [first purpose].'], ['Regulation 11 (1)', '☐ Processing it for [second purpose].'], ['Regulation 11 (2)', '☐ I explicitly agree to the processing of my sensitive or credit data, namely [data].', ['sensitive', 'health', 'credit']], ['Regulation 11 (2)', '☐ I explicitly agree to decisions that rest entirely on automated processing in [decision].', ['watch']], ['Regulation 29', '☐ Receiving marketing through [channel].', ['market']]],
      out: 'I can withdraw my consent at any time through [method]. That does not affect what was processed before.', sign: 'Data subject', ward: 'Legal guardian, if the data subject lacks full legal capacity', by: ['Name', 'Signature', 'Date and time', 'Method of consent'] },
  },
  dpia: {
    ar: { title: 'تقويم أثر معالجة البيانات الشخصية', foot: `نموذج مبني على المادة 25 من اللائحة التنفيذية، ${own(1)}`, lead: 'يعد قبل بدء المعالجة، وتعطى جهة المعالجة نسخة منه، ويعاد إذا أظهر ضررا بعد معالجة أسبابه.', cols: ['العنصر', 'اللائحة', 'تعبأ هنا'],
      body: [['جهة التحكم', '', '@'], ['النشاط أو المنتج', '25 (1)', ''], ['سبب التقويم', '25 (1)', '☐ بيانات حساسة  ☐ ربط مجموعات بيانات  ☐ ناقصو أهلية أو مراقبة أو تقنيات ناشئة أو قرارات آلية  ☐ منتج عالي المخاطر'], ['الغرض والمسوغ النظامي', '25 (2) أ', ''], ['وصف المعالجة وأنواع البيانات ومصادرها ومن يفصح لهم', '25 (2) ب', ''], ['النطاق ونوع البيانات والنطاق الجغرافي', '25 (2) ج', ''], ['السياق والعلاقة بين أصحاب البيانات وجهة التحكم وجهات المعالجة', '25 (2) د', ''], ['الضرورة والتناسب والحد الأدنى', '25 (2) هـ', ''], ['ملاءمة التدابير', '25 (2) ح', '☐ كافية  ☐ غير كافية، ويعاد التقويم بعد ........']],
      risk: 'الآثار والتدابير، بحسب 25 (2) و و ز', rcols: ['الأثر المحتمل على صاحب البيانات', 'شدته', 'احتماله', 'التدبير', 'المسؤول'], kinds: ['مالي', 'نفسي', 'اجتماعي', 'جسدي', ''], sign: 'الاعتماد', by: ['الاسم والصفة', 'التوقيع', 'التاريخ'] },
    en: { title: 'Personal data impact assessment', foot: `A form based on article 25 of the Implementing Regulation. ${own(0)}`, lead: 'Prepared before the processing starts. The processor gets a copy. If it shows harm, it is repeated after the causes are fixed.', cols: ['Element', 'Regulation', 'Fill in'],
      body: [['Controller', '', '@'], ['Activity or product', '25 (1)', ''], ['Why it is assessed', '25 (1)', '☐ Sensitive data  ☐ Linking data sets  ☐ People without full capacity, monitoring, emerging technology or automated decisions  ☐ High-risk product'], ['Purpose and legal basis', '25 (2) a', ''], ['Description, types and sources of data, and who it is disclosed to', '25 (2) b', ''], ['Scope, type of data and geography', '25 (2) c', ''], ['Context, and how data subjects, controller and processors relate', '25 (2) d', ''], ['Necessity, proportionality and minimum data', '25 (2) e', ''], ['Adequacy of the measures', '25 (2) h', '☐ Adequate  ☐ Not adequate, to be repeated after ........']],
      risk: 'Effects and measures, under 25 (2) f and g', rcols: ['Possible effect on the data subject', 'Severity', 'Likelihood', 'Measure', 'Owner'], kinds: ['Financial', 'Psychological', 'Social', 'Physical', ''], sign: 'Approval', by: ['Name and position', 'Signature', 'Date'] },
  },
  interest: {
    ar: { title: 'تقويم المصلحة المشروعة', foot: `نموذج مبني على المادة 16 من اللائحة التنفيذية، ${own(1)}`, lead: 'يعد ويوثق قبل المعالجة، ولا يصلح هذا المسوغ للجهات العامة ولا للبيانات الحساسة.', cols: ['السؤال', 'اللائحة', 'الإجابة'],
      body: [['جهة التحكم', '', '@'], ['المعالجة وأغراضها ونوع البيانات وفئات أصحابها', '16 (3) أ', ''], ['هل الغرض مشروع ولا يخالف أي نظام؟', '16 (3) ب', '☐ نعم، والسبب ........  ☐ لا'], ['هل المعالجة ضرورية لتحقيقه؟', '16 (3) ج', '☐ نعم، والسبب ........  ☐ لا'], ['هل تضر بأصحاب البيانات أو بممارسة حقوقهم؟', '16 (3) د', '☐ لا، والسبب ........  ☐ نعم'], ['ما التدابير التي تجنب المخاطر؟', '16 (3) هـ', ''], ['هل يتوقعها صاحب البيانات عادة؟', '16 (1) د', '☐ نعم، والسبب ........  ☐ لا'], ['هل تتضمن بيانات حساسة؟', '16 (1) ج', '☐ لا  ☐ نعم، فلا يصح هذا المسوغ'], ['النتيجة', '16 (4)', '☐ تمضي المعالجة  ☐ تعدل ويعاد التقويم  ☐ يعتمد مسوغ آخر']], sign: 'الاعتماد', by: ['الاسم والصفة', 'التوقيع', 'التاريخ'] },
    en: { title: 'Legitimate interest assessment', foot: `A form based on article 16 of the Implementing Regulation. ${own(0)}`, lead: 'Prepared and documented before the processing. This basis is not open to public entities and does not cover sensitive data.', cols: ['Question', 'Regulation', 'Answer'],
      body: [['Controller', '', '@'], ['Processing, purposes, type of data and categories of data subjects', '16 (3) a', ''], ['Is the purpose lawful?', '16 (3) b', '☐ Yes, because ........  ☐ No'], ['Is the processing necessary for it?', '16 (3) c', '☐ Yes, because ........  ☐ No'], ['Does it harm data subjects or the use of their rights?', '16 (3) d', '☐ No, because ........  ☐ Yes'], ['Which measures avoid the risks?', '16 (3) e', ''], ['Would the data subject reasonably expect it?', '16 (1) d', '☐ Yes, because ........  ☐ No'], ['Does it involve sensitive data?', '16 (1) c', '☐ No  ☐ Yes, so this basis does not apply'], ['Result', '16 (4)', '☐ Go ahead  ☐ Change it and assess again  ☐ Use another basis']], sign: 'Approval', by: ['Name and position', 'Signature', 'Date'] },
  },
  processor: {
    ar: { title: 'ملحق معالجة البيانات الشخصية', foot: 'مسودة للمراجعة القانونية قبل إرفاقها بالعقد', lead: 'يلحق بالاتفاق بين @ (جهة التحكم) و[اسم جهة المعالجة]، ويسري ما دام الاتفاق ساريا.', cols: ['المعلومة', 'تعبأ هنا'], facts: ['غرض المعالجة', 'فئات البيانات الشخصية', 'مدة المعالجة', 'أنظمة الدول الأخرى التي تخضع لها جهة المعالجة وأثرها', 'جهات المعالجة الفرعية ومن سيفصح له'],
      parts: [['التعليمات', 'تعالج جهة المعالجة البيانات وفق تعليمات جهة التحكم المكتوبة، وإذا رأت أن تعليمة تخالف نظاما في المملكة أشعرت جهة التحكم كتابة ودون تأخير.'], ['الحماية والسرية', 'تطبق التدابير الأمنية المناسبة، ويلتزم موظفوها بالسرية ولو بعد انتهاء عملهم.'], ['التسرب', 'تشعر جهة التحكم بأي تسرب خلال [عدد] ساعة من علمها به، لتتمكن جهة التحكم من إشعار سدايا خلال 72 ساعة.'], ['الإفصاح الوجوبي', 'إذا ألزمها نظام في المملكة بالإفصاح أشعرت جهة التحكم به، ولا يتوقف ذلك على موافقتها المسبقة.'], ['المعالجة الفرعية', 'لا تتعاقد مع جهة فرعية إلا بموافقة مسبقة من جهة التحكم، ولجهة التحكم الاعتراض خلال [عدد] يوما، وتلتزم الجهة الفرعية بمستوى الحماية نفسه.'], ['التحقق', 'تتيح لجهة التحكم أو لمن تعينه التحقق دوريا من التزامها.'], ['الانتهاء', 'عند انتهاء الاتفاق تعيد البيانات أو تتلفها مع نسخها وتقدم ما يثبت ذلك.']], sign: 'الطرفان', by: ['الطرف', 'الاسم والصفة', 'التوقيع', 'التاريخ'], who: ['جهة التحكم', 'جهة المعالجة'] },
    en: { title: 'Personal data processing annex', foot: 'A draft for legal review before it is attached to a contract', lead: 'Attached to the agreement between @ (the controller) and [name of the processor]. It runs for as long as the agreement does.', cols: ['Information', 'Fill in'], facts: ['Purpose of the processing', 'Categories of personal data', 'Duration of the processing', 'Foreign laws the processor is subject to, and their effect', 'Sub-processors and anyone else who gets the data'],
      parts: [['Instructions', 'The processor follows the written instructions of the controller. If it finds that an instruction breaks a law of the Kingdom, it tells the controller in writing without delay.'], ['Protection and confidentiality', 'It applies suitable security measures. Its staff keep the data confidential, even after they leave.'], ['Breaches', 'It notifies the controller of any breach within [number] hours of learning of it, so that the controller can notify SDAIA within 72 hours.'], ['Mandatory disclosure', 'If a law of the Kingdom requires it to disclose data, it notifies the controller. The disclosure does not depend on the controller’s prior approval.'], ['Sub-processing', 'It engages a sub-processor only with the controller’s prior approval, and the controller may object within [number] days. The sub-processor keeps the same level of protection.'], ['Verification', 'It lets the controller, or whoever the controller appoints, verify its compliance periodically.'], ['End', 'When the agreement ends, it returns the data or destroys it with its copies, and provides proof.']], sign: 'The parties', by: ['Party', 'Name and position', 'Signature', 'Date'], who: ['Controller', 'Processor'] },
  },
  transfer: {
    ar: { title: 'تقويم مخاطر نقل البيانات إلى خارج المملكة', foot: `نموذج مبني على المادة 7 من لائحة نقل البيانات الشخصية إلى خارج المملكة، ${own(1)}`, lead: 'يعد قبل النقل إذا اعتمد على إعفاء، أو كان نقلا مستمرا أو واسعا لبيانات حساسة.', cols: ['العنصر', 'لائحة النقل', 'تعبأ هنا'],
      body: [['جهة التحكم', '', '@'], ['المستلم والدولة', '', ''], ['الغرض والمسوغ النظامي', '7 (2)', ''], ['طبيعة المعالجة ونطاقها الجغرافي', '7 (2)', ''], ['الضمان المستخدم', '4 (1)', '☐ البنود التعاقدية القياسية  ☐ القواعد المشتركة الملزمة  ☐ شهادة اعتماد'], ['كفاية الضمانات', '7 (2)', '☐ كافية، والسبب ........  ☐ غير كافية'], ['كيف اقتصر النقل على الحد الأدنى', '7 (2)', ''], ['الضرر المادي أو المعنوي المحتمل واحتماله', '7 (2)', ''], ['ما يمنع المخاطر أو يحد منها', '7 (2)', ''], ['النقل اللاحق من المستلم إلى غيره', '5', '☐ لا يوجد  ☐ يوجد، إلى ........'], ['القرار', '', '☐ يتم النقل  ☐ لا يتم']], sign: 'الاعتماد', by: ['الاسم والصفة', 'التوقيع', 'التاريخ'] },
    en: { title: 'Risk assessment of a transfer outside the Kingdom', foot: `A form based on article 7 of the Regulation on Personal Data Transfer outside the Kingdom. ${own(0)}`, lead: 'Prepared before a transfer that relies on an exemption, or a continuous or large-scale transfer of sensitive data.', cols: ['Element', 'Transfer Regulation', 'Fill in'],
      body: [['Controller', '', '@'], ['Recipient and country', '', ''], ['Purpose and legal basis', '7 (2)', ''], ['Nature and geographic scope of the processing', '7 (2)', ''], ['Safeguard used', '4 (1)', '☐ Standard contractual clauses  ☐ Binding common rules  ☐ Accreditation certificate'], ['Adequacy of the safeguards', '7 (2)', '☐ Adequate, because ........  ☐ Not adequate'], ['How the transfer was kept to the minimum', '7 (2)', ''], ['Possible material or moral harm, and its likelihood', '7 (2)', ''], ['What prevents or reduces the risks', '7 (2)', ''], ['Onward transfer by the recipient', '5', '☐ None  ☐ Yes, to ........'], ['Decision', '', '☐ Transfer  ☐ Do not transfer']], sign: 'Approval', by: ['Name and position', 'Signature', 'Date'] },
  },
  requests: {
    ar: { title: 'سجل طلبات أصحاب البيانات', foot: `نموذج مبني على المادة 3 من اللائحة التنفيذية، ${own(1)}`, lead: 'يقيد كل طلب ولو كان شفهيا، وآخر موعد للرد 30 يوما من تاريخ الطلب، ويجوز التمديد 30 يوما أخرى بإشعار مسبق مسبب، والأنواع هي علم ووصول ونسخة وتصحيح وإتلاف وعدول عن الموافقة.', cols: ['تاريخ الطلب', 'صاحبه', 'النوع', 'تحقق الهوية', 'آخر موعد', 'التمديد وسببه', 'ما تم', 'تاريخ الرد'] },
    en: { title: 'Log of data subject requests', foot: `A form based on article 3 of the Implementing Regulation. ${own(0)}`, lead: 'Every request is logged, spoken ones included. It is due 30 days from its date, and can be extended by another 30 with a reasoned notice in advance. The types are information, access, copy, correction, destruction and withdrawal of consent.', cols: ['Date', 'Requested by', 'Type', 'Identity checked', 'Due', 'Extension and reason', 'Outcome', 'Date answered'] },
  },
};

export const texts = T;
const said = (list, e, at) => list.filter((x) => !x[at] || x[at].some((k) => e[k] === true));

// a: the assessment. w: the times to print on the notice, already worded.
export function form(kind, a, lang, w = {}) {
  const g = T[kind][lang]; const rtl = lang === 'ar'; const { p, table } = writer(rtl); const e = a.entity; const b = a.breach || {};
  const who = e.name || (rtl ? '[اسم الجهة]' : '[name of the entity]');
  const signed = (cols = [3600, 3100, 2800]) => p(g.sign, { style: 'Heading1' }) + table([g.by, g.by.map(() => '')], cols);
  let body = p(g.title, { style: 'Title' });
  if (kind === 'notice') {
    body += p(g.to, { bold: true }) + p(g.lead) + table(g.rows.map((r, i) => [r, [e.name, w.known, w.now][i] || '']), [3400, 6100], false)
      + table([g.cols, ...g.body.map(([k, ref, label]) => [label, k === 'told' ? g.told[b.sent?.users ? 1 : 0] : b[k] || '', ref])], [2900, 5300, 1300]) + signed();
  } else if (kind === 'people') {
    body += p(g.hi) + g.parts.map(([k, h, blank]) => p(h, { style: 'Heading1' }) + p(b[k] || blank)).join('') + p(who, { bold: true });
  } else if (['record', 'dpia', 'interest', 'transfer'].includes(kind)) {
    body += p(g.lead) + table([g.cols, ...g.body.map(([x, ref, y]) => [x, ref, y === '@' ? e.name || '' : y])], [3100, 2100, 4300]);
    if (g.risk) body += p(g.risk, { style: 'Heading1' }) + table([g.rcols, ...g.kinds.map((k) => [k, '', '', '', ''])], [2900, 1150, 1400, 2650, 1400]);
    if (g.sign) body += signed();
  } else if (kind === 'policy') {
    const parts = said(g.parts, e, 3);
    body += p(g.lead, { style: 'Note' }) + parts.map(([h, , text]) => p(h, { style: 'Heading1' }) + p(text.replace('@', who))).join('')
      + p(g.refs, { style: 'Heading1' }) + table([g.cols, ...parts.map(([h, ref]) => [h, ref])], [5700, 3800]);
  } else if (kind === 'consent') {
    body += table(g.facts.map((f, i) => [f, i ? '' : e.name || '']), [3400, 6100], false) + table([[g.q, g.no], ...said(g.yes, e, 2).map(([ref, text]) => [text, ref])], [7500, 2000]) + p(g.out)
      + signed([3300, 2300, 2100, 1800]) + (e.minors ? p(g.ward, { style: 'Heading1' }) + table([g.by, g.by.map(() => '')], [3300, 2300, 2100, 1800]) : '');
  } else if (kind === 'processor') {
    body += p(g.lead.replace('@', who)) + table([g.cols, ...g.facts.map((f) => [f, ''])], [4200, 5300]) + g.parts.map(([h, text], i) => p(`${i + 1}. ${h}`, { style: 'Heading1' }) + p(text)).join('')
      + p(g.sign, { style: 'Heading1' }) + table([g.by, ...g.who.map((x) => [x, '', '', ''])], [2000, 3300, 2500, 1700]);
  } else body += p(g.lead) + table([g.cols, ...Array.from({ length: 12 }, () => g.cols.map(() => ''))], [1500, 2100, 1700, 1700, 1500, 2100, 2200, 1600]);
  return docx(body, { rtl, title: g.title, footer: g.foot, wide: kind === 'requests' });
}
