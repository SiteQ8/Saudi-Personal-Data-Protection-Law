# <img src="docs/mark.svg" width="36" height="36" alt="" align="center"> Saudi Personal Data Protection Law

![A short film of the tool: an invented entity assesses its obligations, black bars cover the words of the page, then it works out a breach deadline and downloads the notice filled in](docs/about/flow-en.gif)

Assess what the Law asks of your entity, download the forms it needs, and work out when to notify SDAIA and when to answer a request.

**[Open it](https://siteq8.github.io/Saudi-Personal-Data-Protection-Law/)** | [How it works](https://siteq8.github.io/Saudi-Personal-Data-Protection-Law/about/en/) | [بالعربية](#بالعربية)

The Law was issued by Royal Decree M/19 and amended by M/148, and its enforcement began on 14 September 2024. It binds every entity that processes the data of individuals inside the Kingdom, and entities outside it that process the data of individuals who live there.

## What it asks for

| Stage | Covers | Obligations |
| --- | --- | --- |
| 1 | Legal basis and consent | 7 |
| 2 | Collection and notice | 9 |
| 3 | Rights of data subjects | 7 |
| 4 | Processing and impact assessment | 11 |
| 5 | Security and breaches | 6 |
| 6 | Disclosure, processors and transfer | 10 |
| 7 | Retention and destruction | 3 |
| 8 | Officer and records | 6 |

The Law does not number its obligations in one list. We joined what the Law and its regulations say on each subject, which makes 59 obligations: 37 bind every entity and 22 depend on what it does, such as sending data abroad or direct marketing. Each one names its articles.

## Time limits

| What | How long | Implementing Regulation |
| --- | --- | --- |
| Notify SDAIA of a breach that may cause harm | 72 hours from learning of it | 24 (1) |
| Notify data subjects who may be harmed | Without undue delay | 24 (5) |
| Carry out a data subject's request | 30 days, or 60 once extended | 3 (1) |
| Tell someone whose data came from another source | 30 days | 4 (3) |
| Keep the record of a processing activity | 5 years after it ends | 33 (1) |

## Penalties

Article 36 of the Law allows a warning or a fine of up to 5,000,000 riyals, which can be doubled for a repeat. Under article 35, disclosing or publishing sensitive data to cause harm or for personal benefit is punished by up to two years in prison, a fine of up to 3,000,000 riyals, or both.

## What it does

1. **Shows the Law as a page.** Each word is an obligation, and a black bar covers it once you meet it.
2. **Finds what binds you.** Tick what your entity does and the rest drops out.
3. **Assesses.** Mark each obligation as met, partly met, not met or not applicable, with an owner and where the evidence is.
4. **Counts the breach hours.** Enter when you learned of it, then download the notice to SDAIA and the notice to data subjects.
5. **Works out the other dates** and adds them to your calendar.
6. **Gives you ten Word forms** in Arabic and English: privacy policy, consent, record of processing, impact assessment, legitimate interest assessment, processor annex, transfer risk assessment, request log and the two breach notices.
7. **Reports.** Print the report, download the register for Excel, or save the assessment as a file.

The score counts a met obligation as 1 and a partly met one as half. What you have not assessed counts as not met, and what does not apply is left out.

Everything stays in the browser. There is no account and no tracking.

## Command line

Needs Node 18 or later and installs nothing else.

```
npx github:SiteQ8/Saudi-Personal-Data-Protection-Law breach 2027-01-03T14:30
```

| Command | What it does |
| --- | --- |
| `scope --abroad --market` | How many obligations bind you |
| `list` | The obligations |
| `show 3` | One of the eight stages, with suggested evidence |
| `init assessment.json --name "..."` | A new assessment file |
| `report assessment.json` | The result and what falls short |
| `breach 2027-01-03T14:30` | Who to notify and by when, in Saudi time |
| `due request 2027-01-03` | The last day to answer. Also `indirect` and `ended` |
| `form policy assessment.json` | A Word file. Run without a command to see the ten names |
| `serve` | The tool on your own computer |

Add `--ar` for Arabic. The page and the command line read the same file.

## MCP server

Read-only, and it answers from the bundled data without opening a connection.

```json
{
  "mcpServers": {
    "saudi-personal-data-protection-law": { "command": "npx", "args": ["-y", "github:SiteQ8/Saudi-Personal-Data-Protection-Law", "mcp"] }
  }
}
```

| Tool | What it returns |
| --- | --- |
| `sapd_scope` | The obligations that bind an entity |
| `sapd_stage` | One of the eight stages in full |
| `sapd_search` | Obligations that match words in Arabic or English |
| `sapd_deadline` | A time limit worked out from its start |
| `sapd_report` | Score and open work of a saved assessment |

## Source

- [The Law, as amended](https://sdaia.gov.sa/en/SDAIA/about/Documents/Personal%20Data%20English%20V2-23April2023-%20Reviewed-.pdf), SDAIA, English
- [Implementing Regulation](https://uqn.gov.sa/details?p=23595), Umm Al-Qura, Arabic
- [Regulation on Personal Data Transfer outside the Kingdom](https://sdaia.gov.sa/Documents/RegulationonPersonalDataEN.pdf), SDAIA, English
- [Rules for Appointing a Personal Data Protection Officer](https://qanoniah.com/en/File/X02Olv9Ben0bm6bL4VkEwqNpA-Rules-for-Appointing-a-Personal-Data-Protection-Officer), as carried by Qanoniah
- The rules of the National Register of Controllers, from [a summary by CMS](https://cms.law/en/omn/legal-updates/new-sdaia-rules-and-guidelines-published-as-ksa-s-personal-data-protection-framework-is-now-enforceable). We did not find the full text

SDAIA put a draft amendment of the Implementing Regulation to consultation from 6 October to 5 November 2026. As of 31 December 2026 we found nothing to show it was adopted, so the toolkit follows the Regulation in force.

The wording is our summary, and the evidence and the forms are our suggestion. The Arabic text of the Law and its regulations is the one that counts, and this is not legal advice. See [NOTICE.md](NOTICE.md).

## Change it

The data is in `data/obligations.json` and the page text in `data/ui.json`. After a change:

```
npm run build
npm test
```

## In my textbook

The 72 hours of this regulation are among the notification clocks collected in an appendix of [Cybersecurity in the Gulf](https://cyberingulf.3li.info/), which also has a chapter on data protection and privacy.

---

<div dir="rtl">

## بالعربية

![عرض قصير للأداة، تقيم جهة مفترضة التزاماتها فتغطي الأشرطة السوداء كلمات الصفحة، ثم تحسب مهلة إشعار التسرب وتنزل الإشعار معبأ](docs/about/flow.gif)

قيم ما يطلبه النظام من جهتك، ونزل النماذج التي تحتاجها، واحسب متى تشعر سدايا ومتى ترد على الطلبات.

**[افتح الأداة](https://siteq8.github.io/Saudi-Personal-Data-Protection-Law/)** | [شرح الأداة](https://siteq8.github.io/Saudi-Personal-Data-Protection-Law/about/)

صدر النظام بالمرسوم الملكي م/19 وعدل بالمرسوم م/148 وبدأ تطبيقه فعليا في 14 سبتمبر 2024، وهو يسري على كل جهة تعالج بيانات أفراد داخل المملكة، وعلى الجهات خارجها إذا عالجت بيانات أفراد مقيمين فيها.

### ما يطلبه

| المرحلة | موضوعها | عدد الالتزامات |
| --- | --- | --- |
| 1 | المسوغ النظامي والموافقة | 7 |
| 2 | الجمع والإبلاغ | 9 |
| 3 | حقوق أصحاب البيانات | 7 |
| 4 | المعالجة وتقويم الأثر | 11 |
| 5 | الأمن والتسرب | 6 |
| 6 | الإفصاح وجهات المعالجة والنقل | 10 |
| 7 | الاحتفاظ والإتلاف | 3 |
| 8 | المسؤول والسجلات | 6 |

لا يرقم النظام التزاماته في قائمة واحدة، لذلك جمعنا ما يخص كل موضوع من النظام ولوائحه فصارت 59 التزاما، منها 37 تلزم كل جهة و22 تتوقف على ما تفعله مثل نقل البيانات خارج المملكة أو التسويق المباشر، ومع كل التزام أرقام مواده.

### المهل

| العمل | المهلة | اللائحة التنفيذية |
| --- | --- | --- |
| إشعار سدايا بتسرب قد يسبب ضررا | 72 ساعة من العلم به | 24 (1) |
| إشعار أصحاب البيانات الذين قد يتضررون | دون تأخير غير مبرر | 24 (5) |
| تنفيذ طلب صاحب البيانات | 30 يوما، وتصبح 60 بعد التمديد | 3 (1) |
| إبلاغ من جمعت بياناته من غيره | 30 يوما | 4 (3) |
| حفظ سجل نشاط المعالجة | 5 سنوات بعد انتهائه | 33 (1) |

### العقوبات

تجيز المادة 36 من النظام الإنذار أو غرامة لا تتجاوز 5,000,000 ريال وتجوز مضاعفتها عند التكرار، وتعاقب المادة 35 من أفصح عن بيانات حساسة أو نشرها بقصد الإضرار أو المنفعة الشخصية بالسجن مدة لا تتجاوز سنتين أو بغرامة لا تتجاوز 3,000,000 ريال أو بكلتيهما.

### ما تفعله الأداة

1. **تعرض النظام صفحة** كل كلمة فيها التزام يغطيه شريط أسود حين تطبقه.
2. **تحدد ما يلزمك** بحسب ما تفعله جهتك وتستبعد الباقي.
3. **تقيم جهتك** وتسجل المسؤول ومكان الدليل لكل التزام.
4. **تحسب ساعات التسرب** ثم تنزل إشعار سدايا وإشعار أصحاب البيانات.
5. **تحسب المهل الأخرى** وتضيفها إلى تقويمك.
6. **تعطيك عشرة نماذج Word** باللغتين، منها سياسة الخصوصية وتقويم الأثر وسجل المعالجة وملحق جهة المعالجة.
7. **تخرج التقرير** للطباعة والسجل لبرنامج Excel وملف التقييم لتكمله لاحقا.

يحسب المطبق كاملا والمطبق جزئيا نصفا، وما لم تقيمه يحسب غير مطبق، أما ما لا ينطبق فلا يدخل في الحساب.

يبقى كل شيء في متصفحك، فلا حساب ولا تتبع.

### سطر الأوامر وخادم MCP

أضف `--ar` إلى أي أمر من الأوامر أعلاه لتقرأ النتيجة بالعربية، وتجد إعداد خادم MCP وأدواته في القسم الإنجليزي.

### المصدر

روابط النظام ولوائحه في القسم الإنجليزي، أما الصياغة المختصرة والأدلة والنماذج فمن عملنا، والمعتمد هو النص العربي للنظام ولوائحه، ولا تغني الأداة عن مشورة قانونية.

طرحت سدايا مسودة تعديل للائحة التنفيذية بين 6 أكتوبر و5 نوفمبر 2026 ولم نجد ما يفيد اعتمادها حتى 31 ديسمبر 2026، فالأداة على اللائحة النافذة.

مهلة 72 ساعة في هذه اللائحة من مهل الإخطار التي جمعتها في ملحق من كتابي [الأمن السيبراني في الخليج العربي](https://cyberingulf.3li.info/)، وفيه فصل عن حماية البيانات والخصوصية.

</div>

---

Made by [Ali AlEnezi](https://3li.info/). MIT licence. Not affiliated with or endorsed by the Saudi Data and AI Authority.
