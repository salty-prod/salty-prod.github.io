// ============================================================
// SALTY STUDIO — Curated Luxury Portfolio Data (2026)
// 21 Curated Works
// ============================================================

window.SALTY_DATA = {
  brand: "SALTY STUDIO",
  telegramUser: "saltybar",
  telegramUrl: "https://t.me/saltybar",
  tagline: "Архитектурный и интерьерный AI-видеопродакшен",

  categories: [
    { id: "all", label: "Все работы" },
    { id: "architecture", label: "Архитектура и дома" },
    { id: "interiors", label: "Интерьеры" },
    { id: "bespoke", label: "Мебель и кухни" },
    { id: "spa", label: "Бани Кело и SPA" }
  ],


  beforeAfter: [
    {
      id: "telei",
      index: "01",
      tab: "Бетон → Готовая кухня",
      niche: "Мебель и кухни · Производство на заказ",
      title: "От чернового бетона до готовой дизайнерской кухни в одном ракурсе",
      desc: "Точная фиксация камеры и геометрии помещения: клиент видит, как пустые стены превращаются в законченное архитектурное пространство с выверенным светом и фактурой фасадов.",
      beforeImg: "./assets/ba/telei_before.jpg?v=ba-2",
      afterImg: "./assets/ba/telei_after.jpg?v=ba-2",
      beforeLabel: "ДО · Черновой бетон",
      afterLabel: "ПОСЛЕ · Готовая кухня",
      specs: [
        { k: "Исходник", v: "Фото объекта / эскиз" },
        { k: "Точность", v: "100% ракурс" }
      ],
      caseId: "telei-build"
    },
    {
      id: "pond",
      index: "02",
      tab: "Участок → Вилла",
      niche: "Загородные дома · Девелопмент",
      title: "От дикого берега до готовой резиденции с отражением в воде",
      desc: "Кинематографичный показ проекта на реальном участке ещё до старта стройки. Идеально для презентации покупателям и рекламных кампаний высокого чека.",
      beforeImg: "./assets/ba/pond_before.jpg",
      afterImg: "./assets/ba/pond_after.jpg",
      beforeLabel: "ДО · Пустой участок",
      afterLabel: "ПОСЛЕ · Готовая вилла",
      specs: [
        { k: "Исходник", v: "1 фото участка" },
        { k: "Съёмки", v: "Без выездов" }
      ],
      caseId: "02-pond-villa"
    },
    {
      id: "shader",
      index: "03",
      tab: "3D-макет → Свет",
      niche: "Дизайн интерьеров · Архитектура",
      title: "Мгновенное оживление серого 3D-макета в живой свет и материю",
      desc: "Последовательное включение освещения, объектов и материалов. Формат с максимальным удержанием внимания для архитектурных и интерьерных проектов.",
      beforeImg: "./assets/ba/shader_before.jpg?v=ba-2",
      afterImg: "./assets/ba/shader_after.jpg?v=ba-2",
      beforeLabel: "ДО · Серый 3D-макет",
      afterLabel: "ПОСЛЕ · Живой свет",
      specs: [
        { k: "Формат", v: "Цикл · 9:16" },
        { k: "Задача", v: "Охват и статус" }
      ],
      caseId: "shader-toggle"
    },
    {
      id: "hallway",
      index: "04",
      tab: "Смена эстетик",
      niche: "Интерьеры · Отделка",
      title: "Одно пространство — восемь архитектурных концепций в одной точке",
      desc: "Неподвижная камера и безупречные переходы от светлого травертина до чёрного мрамора и тёплого дерева. Наглядная демонстрация стиля и качества работы.",
      beforeImg: "./assets/ba/hallway_before.jpg",
      afterImg: "./assets/ba/hallway_after.jpg",
      beforeLabel: "Светлый травертин",
      afterLabel: "Чёрный мрамор",
      specs: [
        { k: "Вариантов", v: "8 стилей" },
        { k: "Формат", v: "9:16 · Full HD" }
      ],
      caseId: "hallway-styles"
    },
    {
      id: "aerial",
      index: "05",
      tab: "Аэро-таймлапс",
      niche: "Застройщики · Коттеджные посёлки",
      title: "Полный цикл застройки участка с высоты птичьего полёта",
      desc: "Показывает масштаб, порядок и благоустройство за полминуты — заменяя год реальных выездов с дроном.",
      beforeImg: "./assets/ba/aerial_before.jpg",
      afterImg: "./assets/ba/aerial_after.jpg",
      beforeLabel: "ДО · Пустая земля",
      afterLabel: "ПОСЛЕ · Дом и ландшафт",
      specs: [
        { k: "Формат", v: "Аэро-фильм" },
        { k: "Применение", v: "Сайт и реклама" }
      ],
      caseId: "01-aerial-plot"
    }
  ],

  cases: [
    {
      id: "kelo-residence",
      num: "01",
      featured: true,
      isNew: true,
      category: "spa",
      categoryLabel: "Бани Кело и SPA",
      title: "Резиденция из сухостоя Кело",
      subtitle: "Имиджевый микро-фильм: от величественного фасада до живого огня камина",
      duration: "00:45",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Передать статус и тактильную глубину премиального дома из сухостоя Кело, чтобы обосновать высокий чек до личного визита клиента.",
      result: "Атмосферный брендовый фильм с проработанным светом, звуком огня и естественной физикой камеры.",
      video: "./assets/videos/kelo-residence.mp4",
      poster: "./assets/posters/kelo-residence.jpg?v=poster-2"
    },
    {
      id: "marble-minimal",
      num: "02",
      featured: true,
      isNew: true,
      category: "interiors",
      categoryLabel: "Интерьеры",
      title: "Чёрный мрамор и тёплый минимализм",
      subtitle: "Архитектурный обзор резиденции: гостиная, камень и золотая сантехника",
      duration: "00:28",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Показать цельность дорогого интерьерного проекта с акцентом на контраст тёплого текстиля, чёрного мрамора и латуни.",
      result: "Кинематографичный видео-тур журнального уровня без выездной съёмочной группы.",
      video: "./assets/videos/marble-minimal.mp4",
      poster: "./assets/posters/marble-minimal.jpg?v=poster-2"
    },
    {
      id: "kres-l75",
      num: "03",
      featured: true,
      isNew: true,
      category: "architecture",
      categoryLabel: "Архитектура и дома",
      title: "Деревянное шале · Тур 60 к/с",
      subtitle: "Сверхплавный кино-пролёт по загородной резиденции, террасе и второму свету",
      duration: "00:20",
      format: "9:16 · 60 к/с",
      year: "2026",
      task: "Создать ощущение личного присутствия внутри загородного дома с идеальной плавностью движения камеры.",
      result: "Флагманский ролик 60 к/с для сайта, рекламы и презентаций в офисе продаж.",
      video: "./assets/videos/kres-l75.mp4",
      poster: "./assets/posters/kres-l75.jpg?v=poster-2"
    },
    {
      id: "villa-interior",
      num: "04",
      featured: true,
      isNew: false,
      category: "architecture",
      categoryLabel: "Архитектура и дома",
      title: "Вилла у воды · Утренний тур",
      subtitle: "Современный загородный дом: фасад, двухсветная гостиная с камином и бассейн",
      duration: "00:33",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Показать архитектуру и интерьер виллы через живой утренний сценарий — от чашки кофе до панорамы террасы у воды.",
      result: "Цельный имиджевый мини-фильм с плавными переходами между фасадом, гостиной и бассейном.",
      video: "./assets/videos/villa-interior.mp4",
      poster: "./assets/posters/villa-interior.jpg?v=poster-2"
    },
    {
      id: "telei-build",
      num: "05",
      featured: true,
      isNew: false,
      category: "bespoke",
      categoryLabel: "Мебель и кухни",
      title: "Из бетона в готовую кухню",
      subtitle: "Бесшовная трансформация чернового помещения в законченную кухню-гостиную",
      duration: "00:12",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Показать клиенту путь от голых стен до идеального пространства за 12 секунд с полной фиксацией ракурса.",
      result: "Сильный визуальный хук для охватов и рекламы мебельного производства.",
      video: "./assets/videos/telei-build.mp4",
      poster: "./assets/posters/telei-build.jpg?v=poster-2"
    },
    {
      id: "shader-toggle",
      num: "06",
      featured: true,
      isNew: false,
      category: "interiors",
      categoryLabel: "Интерьеры",
      title: "От 3D-макета к живому свету",
      subtitle: "Поэтапная смена освещения, мебели и фактуры натурального дерева в одном ракурсе",
      duration: "00:07",
      format: "9:16 · Цикл",
      year: "2026",
      task: "Создать сверхкороткий зацикленный 7-секундный формат с досматриваемостью выше 100%.",
      result: "Точный и чистый ролик для органического роста и привлечения заявок на дизайн-проекты.",
      video: "./assets/videos/shader-toggle.mp4",
      poster: "./assets/posters/shader-toggle.jpg?v=poster-3"
    },
    {
      id: "case-0728a",
      num: "07",
      featured: false,
      isNew: false,
      category: "interiors",
      categoryLabel: "Интерьеры",
      title: "Утро в мастер-спальне",
      subtitle: "Приватная спальня, подсвеченная гардеробная и зона отдыха в мягком утреннем свете",
      duration: "00:29",
      format: "9:16 · 60 к/с",
      year: "2026",
      task: "Раскрыть эргономику и статус мастер-блока через живую сценарную подачу, свет и фактуру отделки.",
      result: "Тёплый, дорогой ролик 60 к/с, который продаёт не квадратные метры, а ощущение жизни в интерьере.",
      video: "./assets/videos/case-0728a.mp4",
      poster: "./assets/posters/case-0728a.jpg?v=poster-2"
    },
    {
      id: "hallway-styles",
      num: "08",
      featured: false,
      isNew: false,
      category: "interiors",
      categoryLabel: "Интерьеры",
      title: "Восемь стилей одной прихожей",
      subtitle: "Неподвижная камера и мгновенная смена 8 отделок: от терракоты и дерева до чёрного мрамора",
      duration: "00:10",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Показать в одном ракурсе, как отделка, свет и фактура меняют характер одного и того же пространства.",
      result: "Виральный 10-секундный формат с высокой досматриваемостью и сохранениями в закладки.",
      video: "./assets/videos/hallway-styles.mp4",
      poster: "./assets/posters/hallway-styles.jpg?v=poster-2"
    },
    {
      id: "case-ex1",
      num: "09",
      featured: false,
      isNew: false,
      category: "bespoke",
      categoryLabel: "Мебель и кухни",
      title: "Сборка кухни-гостиной · 60 к/с",
      subtitle: "Плавный таймлапс превращения пустой комнаты в готовое пространство с кухней и обеденной зоной",
      duration: "00:14",
      format: "9:16 · 60 к/с",
      year: "2026",
      task: "Наглядно и динамично показать монтаж кухни и меблировку комнаты в одном статичном ракурсе.",
      result: "Сверхплавный ролик 60 к/с с чистой геометрией, идеальный для таргета и Reels.",
      video: "./assets/videos/case-ex1.mp4",
      poster: "./assets/posters/case-ex1.jpg?v=poster-2"
    },
    {
      id: "product-lamp",
      num: "10",
      featured: false,
      isNew: false,
      category: "bespoke",
      categoryLabel: "Мебель и кухни",
      title: "От чертежа к пространству",
      subtitle: "3D-разборка дизайнерского светильника из травертина и стали с переходом в солнечный интерьер",
      duration: "00:55",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Создать имиджевый предметный фильм о точности материалов, формы и света для бренда дизайна.",
      result: "Кинематографичный продуктовый сторителлинг журнального уровня с 3D-разборкой и инфографикой.",
      video: "./assets/videos/product-lamp.mp4",
      poster: "./assets/posters/product-lamp.jpg?v=poster-2"
    },
    {
      id: "modular-choice",
      num: "11",
      featured: false,
      isNew: false,
      category: "architecture",
      categoryLabel: "Архитектура и дома",
      title: "Девять модульных домов на участке",
      subtitle: "Интерактивный формат смены 9 проектов и сезонов на одном участке — от лета до снежной зимы",
      duration: "00:17",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Запустить вовлекающий ролик-голосование, который собирает комментарии и лиды для застройщика.",
      result: "Сильный охватный формат для соцсетей с моментальным сравнением линейки домов.",
      video: "./assets/videos/modular-choice.mp4",
      poster: "./assets/posters/modular-choice.jpg?v=poster-2"
    },
    {
      id: "classic-kitchen",
      num: "12",
      featured: false,
      isNew: false,
      category: "bespoke",
      categoryLabel: "Мебель и кухни",
      title: "Неоклассическая кухня на заказ",
      subtitle: "Детальный видео-тур по резным фасадам, витражному стеклу, порталу и мраморному полу",
      duration: "00:34",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Передать тонкую резьбу, фактуру камня и глубину классической мебели премиум-класса.",
      result: "Спокойный презентационный ролик, подчёркивающий ручную деталировку и высокий чек изделия.",
      video: "./assets/videos/classic-kitchen.mp4",
      poster: "./assets/posters/classic-kitchen.jpg?v=poster-2"
    },
    {
      id: "kelo-craft",
      num: "13",
      featured: false,
      isNew: false,
      category: "spa",
      categoryLabel: "Бани Кело и SPA",
      title: "Анатомия бревна Кело · 320 лет",
      subtitle: "Экспертный ролик с картой и инфографикой: чем карельский сухостой отличается от обычной сосны",
      duration: "01:02",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Наглядно доказать ценность материала через плотность годовых колец, географию и визуальные схемы.",
      result: "Глубокий экспертный ролик, снимающий возражения по цене ещё до первого звонка.",
      video: "./assets/videos/kelo-craft.mp4",
      poster: "./assets/posters/kelo-craft.jpg?v=poster-2"
    },
    {
      id: "case-0111",
      num: "14",
      featured: false,
      isNew: false,
      category: "spa",
      categoryLabel: "Бани Кело и SPA",
      title: "Интерьер из бревна · Контраст уровня",
      subtitle: "Сверхплавный обзор живых интерьеров сруба: парная, камин и массивная дубовая столовая",
      duration: "00:09",
      format: "9:16 · 60 к/с",
      year: "2026",
      task: "Удержать внимание за счёт контраста и показать статусную отделку деревянного дома за 9 секунд.",
      result: "Динамичный короткий ролик 60 к/с с высокой досматриваемостью в ленте Reels и Shorts.",
      video: "./assets/videos/case-0111.mp4",
      poster: "./assets/posters/case-0111.jpg?v=poster-2"
    },
    {
      id: "telei-styles",
      num: "15",
      featured: false,
      isNew: false,
      category: "bespoke",
      categoryLabel: "Мебель и кухни",
      title: "Четыре эстетики пространства",
      subtitle: "Смена 4 концепций — от тёплого дуба до неоклассики — в единой точке камеры",
      duration: "00:13",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Раскрыть широту ассортимента и индивидуальный подход к разным интерьерным стилям.",
      result: "Ролик с высоким процентом сохранений и пересылок среди заказчиков кухонь.",
      video: "./assets/videos/telei-styles.mp4",
      poster: "./assets/posters/telei-styles.jpg?v=poster-2"
    },
    {
      id: "vera-overadesign",
      num: "16",
      featured: false,
      isNew: false,
      category: "interiors",
      categoryLabel: "Интерьеры",
      title: "Свет и материя в интерьере",
      subtitle: "Оживление 3D-интерьера с послойным включением света, мебели и фактур",
      duration: "00:15",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Превратить статичные 3D-визуализации в живой технологичный формат для соцсетей.",
      result: "Запоминающийся визуальный приём с поэтапным включением света и материалов, удерживающий до последнего кадра.",
      video: "./assets/videos/vera-overadesign.mp4",
      poster: "./assets/posters/vera-overadesign.jpg?v=poster-2"
    },
    {
      id: "case-scenary7",
      num: "17",
      featured: false,
      isNew: false,
      category: "spa",
      categoryLabel: "Бани Кело и SPA",
      title: "Дыхание сосны Кело",
      subtitle: "Природная фактура сухостойного дерева в смене солнца, дождя и влажности",
      duration: "00:18",
      format: "9:16 · 60 к/с",
      year: "2026",
      task: "Показать живой характер векового сухостоя через макропланы, физику влаги и спокойный сторителлинг.",
      result: "Глубокий имиджевый ролик 60 к/с, который формирует доверие к материалу и продукту.",
      video: "./assets/videos/case-scenary7.mp4",
      poster: "./assets/posters/case-scenary7.jpg?v=poster-2"
    },
    {
      id: "sokol-winter",
      num: "18",
      featured: false,
      isNew: false,
      category: "architecture",
      categoryLabel: "Архитектура и дома",
      title: "Зимняя сборка загородного дома",
      subtitle: "Таймлапс возведения каркасного дома на заснеженном участке",
      duration: "00:11",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Наглядно показать всесезонность строительства и скорость сборки дома.",
      result: "Динамичный 11-секундный ролик для зимней рекламной кампании застройщика.",
      video: "./assets/videos/sokol-winter.mp4",
      poster: "./assets/posters/sokol-winter.jpg?v=poster-2"
    },
    {
      id: "02-pond-villa",
      num: "19",
      featured: false,
      isNew: false,
      category: "architecture",
      categoryLabel: "Архитектура и дома",
      title: "Вилла у лесного пруда",
      subtitle: "Таймлапс строительства от пустого берега до вечернего света на воде",
      duration: "00:39",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Передать атмосферу загородной резиденции ещё на этапе проектирования.",
      result: "Кинематографичная презентация проекта, заменяющая дорогой архитектурный ролик.",
      video: "./assets/videos/02-pond-villa.mp4",
      poster: "./assets/posters/02-pond-villa.jpg?v=poster-2"
    },
    {
      id: "01-aerial-plot",
      num: "20",
      featured: false,
      isNew: false,
      category: "architecture",
      categoryLabel: "Архитектура и дома",
      title: "Аэро-таймлапс: участок 10 соток",
      subtitle: "Полный цикл стройки дома, бани и ландшафта с высоты птичьего полёта",
      duration: "00:27",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Показать планировку участка и все этапы строительства без года реальных съёмок.",
      result: "Флагманский ролик для рекламы и закрепа строительной компании.",
      video: "./assets/videos/01-aerial-plot.mp4",
      poster: "./assets/posters/01-aerial-plot.jpg?v=poster-2"
    },
    {
      id: "04-3d-cutaway",
      num: "21",
      featured: false,
      isNew: false,
      category: "architecture",
      categoryLabel: "Архитектура и дома",
      title: "3D-разрез и раскрытие планировки",
      subtitle: "Архитектурный срез дома с мебелью и мягким закатным освещением",
      duration: "00:47",
      format: "9:16 · Full HD",
      year: "2026",
      task: "Сделать 2D-планировку объёмной и эмоционально понятной для покупателя.",
      result: "Наглядный обзор эргономики, который клиенты сохраняют и обсуждают с семьёй.",
      video: "./assets/videos/04-3d-cutaway.mp4",
      poster: "./assets/posters/04-3d-cutaway.jpg?v=poster-2"
    }
  ],

  method: [
    {
      num: "01",
      time: "День 0",
      title: "Исходники и замысел",
      desc: "Достаточно фото объекта, 3D-рендеров, чертежей или ссылки на проект. Формулирую задачу и визуальный вектор."
    },
    {
      num: "02",
      time: "День 1",
      title: "Ключевые кадры",
      desc: "Собираю фотореалистичную раскадровку с точным светом и геометрией. Вы утверждаете каждый кадр до анимации."
    },
    {
      num: "03",
      time: "День 2–3",
      title: "Движение и звук",
      desc: "Оживляю сцены с естественной физикой камеры, добавляю саунд-дизайн, диктора и деликатную типографику."
    },
    {
      num: "04",
      time: "Финал",
      title: "Чистый мастер",
      desc: "Сдаю готовые файлы 9:16 и 16:9 без водяных знаков с полными правами для рекламы, сайта и соцсетей."
    }
  ],

  faq: [
    {
      q: "Будет ли ролик точно повторять наш реальный объект, а не случайную генерацию?",
      a: "Да. Я работаю строго от ваших исходников — фотографий участка, 3D-рендеров, чертежей или каталога. В пайплайне фиксируются пропорции, фактуры, фасады и ракурс камеры."
    },
    {
      q: "Нужно ли готовое ТЗ и сценарий для старта?",
      a: "Не обязательно. Можно прийти с задачей на уровне «нужно эффектно показать новый проект» — я предложу 2–3 сильные концепции, пропишу раскадровку и соберу ролик под ключ."
    },
    {
      q: "Можно ли увидеть качество на нашем объекте до большого заказа?",
      a: "Да. Для первого знакомства могу подготовить короткий тестовый фрагмент до 10 секунд на материале вашего объекта — напишите в Telegram @saltybar, согласуем формат и условия."
    },
    {
      q: "Подходят ли ролики для коммерческой рекламы и экранов в офисе продаж?",
      a: "Да. Вы получаете чистые мастер-файлы в Full HD / 4K (включая 60 к/с при необходимости) с полными коммерческими правами для любых площадок."
    }
  ]
};
