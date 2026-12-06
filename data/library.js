/* ==========================================================================
   Library: the volumes we write, as first-class objects.
   These are OUR books, not the external references in references.js.
   A volume's chapter list stays empty until its own PDF arrives and is
   indexed from its table of contents. Nothing here is guessed.
   ========================================================================== */
(function () {
  "use strict";

  window.VOLUMES = [
    {
      id: "vol-dw-1",
      series: { ar: "سلسلة مياه الشرب", en: "Drinking water series" },
      n: 1, of: 2,
      title: { ar: "مياه الشرب · المجلد الأول", en: "Drinking Water · Volume 1" },
      pages: 156,
      chapterCount: null,
      chapters: [],
      track: "drinking-water",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الأول من سلسلة مياه الشرب، 156 صفحة. يغذّي مسار مياه الشرب. قائمة فصوله تُفرَّغ من فهرس الكتاب عند وصول ملفه، وربط الموضوعات يُبنى على تلك القائمة.",
        en: "Volume 1 of the drinking water series, 156 pages. It feeds the drinking water track. Its chapter list is transcribed from the book's own table of contents when the file arrives, and topic links are built from that list."
      },
      file: null
    },
    {
      id: "vol-dw-2",
      series: { ar: "سلسلة مياه الشرب", en: "Drinking water series" },
      n: 2, of: 2,
      title: { ar: "مياه الشرب · المجلد الثاني", en: "Drinking Water · Volume 2" },
      pages: 118,
      chapterCount: null,
      chapters: [],
      track: "drinking-water",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الثاني من سلسلة مياه الشرب، 118 صفحة. يغذّي مسار مياه الشرب. الفصول والربط بالموضوعات بانتظار الفهرس.",
        en: "Volume 2 of the drinking water series, 118 pages. It feeds the drinking water track. Chapters and topic links await the table of contents."
      },
      file: null
    },
    {
      id: "vol-gw-2",
      series: { ar: "سلسلة المياه الجوفية", en: "Groundwater series" },
      n: 2, of: null,
      title: { ar: "المياه الجوفية · المجلد الثاني", en: "Groundwater · Volume 2" },
      pages: 163,
      chapterCount: null,
      chapters: [],
      track: "groundwater",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الثاني من سلسلة المياه الجوفية، 163 صفحة. يغذّي مسار المياه الجوفية. الفصول بانتظار الفهرس.",
        en: "Volume 2 of the groundwater series, 163 pages. It feeds the groundwater track. Chapters await the table of contents."
      },
      file: null
    },
    {
      id: "vol-fl-1",
      series: { ar: "سلسلة الفيضانات", en: "Flood series" },
      n: 1, of: null,
      title: { ar: "الفيضانات · المجلد الأول", en: "Floods · Volume 1" },
      pages: 127,
      chapterCount: 16,
      chapters: [],
      track: "floods",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الأول من سلسلة الفيضانات، 127 صفحة في ستة عشر فصلًا. يغذّي مسار الفيضانات ومياه الأمطار. أسماء الفصول تُنقل من الفهرس عند وصول الملف.",
        en: "Volume 1 of the flood series, 127 pages in sixteen chapters. It feeds the floods and stormwater track. Chapter titles are taken from the contents page when the file arrives."
      },
      file: null
    },
    {
      id: "vol-dsl-1",
      series: { ar: "سلسلة تحلية المياه", en: "Desalination series" },
      n: 1, of: 4,
      title: { ar: "تحلية المياه · المجلد الأول", en: "Desalination · Volume 1" },
      pages: 104,
      chapterCount: null,
      chapters: [],
      track: "desalination",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الأول من سلسلة تحلية المياه، 104 صفحات. يغذّي مسار تحلية المياه. الفصول بانتظار الفهرس.",
        en: "Volume 1 of the desalination series, 104 pages. It feeds the desalination track. Chapters await the table of contents."
      },
      file: null
    },
    {
      id: "vol-dsl-2",
      series: { ar: "سلسلة تحلية المياه", en: "Desalination series" },
      n: 2, of: 4,
      title: { ar: "تحلية المياه · المجلد الثاني", en: "Desalination · Volume 2" },
      pages: 106,
      chapterCount: null,
      chapters: [],
      track: "desalination",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الثاني من سلسلة تحلية المياه، 106 صفحات. يغذّي مسار تحلية المياه. الفصول بانتظار الفهرس.",
        en: "Volume 2 of the desalination series, 106 pages. It feeds the desalination track. Chapters await the table of contents."
      },
      file: null
    },
    {
      id: "vol-dsl-3",
      series: { ar: "سلسلة تحلية المياه", en: "Desalination series" },
      n: 3, of: 4,
      title: { ar: "تحلية المياه · المجلد الثالث", en: "Desalination · Volume 3" },
      pages: 109,
      chapterCount: null,
      chapters: [],
      track: "desalination",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الثالث من سلسلة تحلية المياه، 109 صفحات. يغذّي مسار تحلية المياه. الفصول بانتظار الفهرس.",
        en: "Volume 3 of the desalination series, 109 pages. It feeds the desalination track. Chapters await the table of contents."
      },
      file: null
    },
    {
      id: "vol-dsl-4",
      series: { ar: "سلسلة تحلية المياه", en: "Desalination series" },
      n: 4, of: 4,
      title: { ar: "تحلية المياه · المجلد الرابع", en: "Desalination · Volume 4" },
      pages: 131,
      chapterCount: null,
      chapters: [],
      track: "desalination",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الرابع من سلسلة تحلية المياه، 131 صفحة. يغذّي مسار تحلية المياه. الفصول بانتظار الفهرس.",
        en: "Volume 4 of the desalination series, 131 pages. It feeds the desalination track. Chapters await the table of contents."
      },
      file: null
    },
    {
      id: "vol-dsl-all",
      series: { ar: "سلسلة تحلية المياه", en: "Desalination series" },
      n: 0, of: 4,
      title: { ar: "تحلية المياه · المجلد الجامع", en: "Desalination · Collected Volume" },
      pages: 452,
      chapterCount: null,
      chapters: [],
      track: "desalination",
      topics: [],
      status: "progress",
      summary: {
        ar: "المجلد الجامع لسلسلة تحلية المياه: المجلدات الأربعة في ملف واحد، 452 صفحة. يغذّي مسار تحلية المياه.",
        en: "The collected desalination volume: the four volumes in one file, 452 pages. It feeds the desalination track."
      },
      file: null
    },
    {
      id: "vol-umbrella",
      series: { ar: "المرجع الجامع", en: "Umbrella reference" },
      n: 0, of: null,
      title: { ar: "المرجع الجامع للمنصة", en: "The platform's umbrella reference" },
      pages: 33,
      chapterCount: 8,
      chapters: [],
      track: null,
      topics: [],
      status: "progress",
      summary: {
        ar: "مجلد قصير في ثمانية فصول و33 صفحة، يربط موضوعات المسارات التسعة ببعضها ويشرح الترتيب الذي تُدرَّس به. أسماء الفصول تُنقل من الفهرس عند وصول الملف.",
        en: "A short volume in eight chapters and 33 pages that links the topics of all nine tracks and explains the order they are taught in. Chapter titles are taken from the contents page when the file arrives."
      },
      file: null
    }
  ];

  /* Volumes that feed a given topic: explicit links once chapters are indexed. */
  window.VOLUME_TOPICS = {};
})();
