import type { LanguageCode } from './types';

export interface UiStrings {
  isRtl: boolean;
  nav: {
    planner: string;
    reasoning: string;
    plans: string;
    sources: string;
    testScenario: string;
  };
  hero: {
    eyebrow: string;
    greeting: string;
    subtitle: string;
    venuesCount: string;
    offersCount: string;
    languagesCount: string;
    approvalGate: string;
  };
  form: {
    heading: string;
    subtext: string;
    loadDemo: string;
    familySize: string;
    children: string;
    budgetLabel: string;
    grandparentMobility: string;
    mobilityLow: string;
    mobilityLowHint: string;
    mobilityMedium: string;
    mobilityMediumHint: string;
    mobilityHigh: string;
    mobilityHighHint: string;
    foodPreference: string;
    foodTraditional: string;
    foodFamilyDining: string;
    foodChaiLight: string;
    foodAny: string;
    startTime: string;
    outingDate: string;
    languageLabel: string;
    planButton: string;
    planningButton: string;
    rainButton: string;
    replanningButton: string;
    budgetRangeHint: string;
  };
  reasoning: {
    title: string;
    replanTitle: string;
    inspectAll: string;
    collapseAll: string;
    stepsMeta: string;
  };
  plans: {
    heading: string;
    recommended: string;
    alternative: string;
    overBudgetOption: string;
    approved: string;
    finalCost: string;
    budgetLeft: string;
    overBy: string;
    offersSaved: string;
    travelStops: string;
    indoorOutdoor: string;
    rawSubtotal: string;
    transportNote: string;
    viewTimeline: string;
    viewingTimeline: string;
    approvePlanA: string;
    approvePlanB: string;
    finalised: string;
    overBudgetDisabled: string;
    noPlanFitsTitle: string;
    noPlanFitsBody: string;
    simulateRain: string;
    approveCta: string;
    planApproved: string;
    promptLabel: string;
    finalisedNotice: string;
  };
  budgetBar: {
    label: string;
    revisedLabel: string;
    entry: string;
    food: string;
    saved: string;
    remaining: string;
    overBudgetBy: string;
    transportExcluded: string;
  };
  replan: {
    whatChanged: string;
    originalCost: string;
    revisedCost: string;
    costChange: string;
    budgetRemaining: string;
    noChange: string;
    backToOriginal: string;
    revisedTimeline: string;
    rejectedOptions: string;
    approveRevised: string;
    revisedApproved: string;
    retryButton: string;
    retryPlanError: string;
    retryReplanError: string;
  };
  sources: {
    heading: string;
    offersTab: string;
    placesTab: string;
    travelTab: string;
    rejectionsTab: string;
  };
  actions: {
    copyItinerary: string;
    copied: string;
    print: string;
  };
}

export const UI_STRINGS: Record<LanguageCode, UiStrings> = {
  English: {
    isRtl: false,
    nav: {
      planner: 'Planner',
      reasoning: 'Reasoning',
      plans: 'Plans',
      sources: 'Sources',
      testScenario: 'Test Scenario',
    },
    hero: {
      eyebrow: 'GDG BuildSprint · Local Experiences · Mock Data Only',
      greeting: 'Assalam-o-Alaikum! Welcome to Peshawar — let us plan a calm, joyful day for your family.',
      subtitle: 'Verified hours, travel times, accessibility checks, and live offer rules before you approve.',
      venuesCount: '10 Peshawar venues',
      offersCount: '3 live-checked offers',
      languagesCount: '4 languages',
      approvalGate: 'Human approval gate',
    },
    form: {
      heading: 'Family details',
      subtext: 'Mock local data only · No personal records saved',
      loadDemo: 'Load demo',
      familySize: 'Family size',
      children: 'Children',
      budgetLabel: 'Total budget (PKR)',
      grandparentMobility: 'Grandparent mobility',
      mobilityLow: 'Low',
      mobilityLowHint: 'Cannot walk far',
      mobilityMedium: 'Medium',
      mobilityMediumHint: 'Short pauses ok',
      mobilityHigh: 'High',
      mobilityHighHint: 'Parks & lanes ok',
      foodPreference: 'Food preference',
      foodTraditional: 'Traditional (Karahi / Tikka)',
      foodFamilyDining: 'Family Restaurant Dining',
      foodChaiLight: 'Chai & Light Snacks',
      foodAny: 'Flexible / Best Value',
      startTime: 'Start time',
      outingDate: 'Outing date (offer check)',
      languageLabel: 'Language & greeting',
      planButton: 'Plan Family Day',
      planningButton: 'Running agent checks...',
      rainButton: 'Midday change: Rain & early closure',
      replanningButton: 'Rebuilding indoor afternoon...',
      budgetRangeHint: 'Slider range: Rs 2,000 – Rs 20,000',
    },
    reasoning: {
      title: 'Agent reasoning steps',
      replanTitle: 'Midday replan reasoning steps',
      inspectAll: 'Inspect all steps',
      collapseAll: 'Collapse details',
      stepsMeta: 'verified steps · 2 data sources queried (Places Catalog, Offers Ledger)',
    },
    plans: {
      heading: 'Compare two timed plans',
      recommended: 'Recommended option',
      alternative: 'Alternative option',
      overBudgetOption: 'Over budget',
      approved: 'Approved',
      finalCost: 'Final cost',
      budgetLeft: 'Budget left',
      overBy: 'Over by',
      offersSaved: 'Offers saved',
      travelStops: 'Travel & stops',
      indoorOutdoor: 'Indoor / Outdoor',
      rawSubtotal: 'Raw subtotal',
      transportNote: 'Transport excluded',
      viewTimeline: 'View timeline',
      viewingTimeline: 'Viewing timeline',
      approvePlanA: 'Approve Plan A',
      approvePlanB: 'Approve Plan B',
      finalised: 'Finalised',
      overBudgetDisabled: 'Over budget',
      noPlanFitsTitle: 'No plan fits this budget',
      noPlanFitsBody: 'Even after rebuilding with free and lowest-cost venues, the total still exceeds your budget. Raise your budget or reduce party size before approving.',
      simulateRain: 'Simulate rain & closure',
      approveCta: 'Approve & Finalise Plan',
      planApproved: 'Plan Approved',
      promptLabel: 'Please review both timed plans below and approve one before I lock your schedule.',
      finalisedNotice: 'Itinerary finalised. You can still simulate a midday weather change below.',
    },
    budgetBar: {
      label: 'Budget breakdown',
      revisedLabel: 'Revised indoor budget allocation',
      entry: 'Entry',
      food: 'Food & chai',
      saved: 'Saved',
      remaining: 'remaining',
      overBudgetBy: 'Over budget by',
      transportExcluded: 'Transport not included',
    },
    replan: {
      whatChanged: 'What changed and why',
      originalCost: 'Original cost',
      revisedCost: 'Revised cost',
      costChange: 'Cost change',
      budgetRemaining: 'Budget remaining',
      noChange: 'No change',
      backToOriginal: 'Back to original',
      revisedTimeline: 'Revised timeline',
      rejectedOptions: 'Rejected afternoon options',
      approveRevised: 'Approve Revised Plan',
      revisedApproved: 'Revised Plan Approved',
      retryButton: 'Retry rain replan',
      retryPlanError: 'We could not reach the planner service right now. Please check your connection and try again.',
      retryReplanError: 'Could not rebuild the rainy-day afternoon right now. Please try again in a moment.',
    },
    sources: {
      heading: 'Data sources & checks',
      offersTab: 'Offers',
      placesTab: 'Places',
      travelTab: 'Travel Times',
      rejectionsTab: 'Rejections',
    },
    actions: {
      copyItinerary: 'Copy itinerary',
      copied: 'Copied',
      print: 'Print',
    },
  },
  Urdu: {
    isRtl: true,
    nav: {
      planner: 'پلانر',
      reasoning: 'استدلال',
      plans: 'منصوبے',
      sources: 'ذرائع',
      testScenario: 'ٹیسٹ منظرنامہ',
    },
    hero: {
      eyebrow: 'جی ڈی جی بلڈ اسپرنٹ · مقامی تجربات · صرف فرضی ڈیٹا',
      greeting: 'پشاور میں خوش آمدید — آئیے آپ کے خاندان کے لیے ایک پرسکون اور خوشگوار دن کا منصوبہ بنائیں۔',
      subtitle: 'منظوری سے پہلے اوقات، سفر کا وقت، چلنے کی سہولت اور پیشکشوں کی تصدیق کی گئی ہے۔',
      venuesCount: '10 پشاور مقامات',
      offersCount: '3 پیشکشیں',
      languagesCount: '4 زبانیں',
      approvalGate: 'انسانی منظوری لازمی',
    },
    form: {
      heading: 'خاندان کی تفصیلات',
      subtext: 'صرف فرضی مقامی ڈیٹا · کوئی ذاتی ریکارڈ محفوظ نہیں',
      loadDemo: 'ڈیمو لوڈ کریں',
      familySize: 'افراد کی تعداد',
      children: 'بچے',
      budgetLabel: 'کل بجٹ (روپے)',
      grandparentMobility: 'بزرگ کی چلنے کی صلاحیت',
      mobilityLow: 'کم',
      mobilityLowHint: 'دور نہیں چل سکتے',
      mobilityMedium: 'درمیانی',
      mobilityMediumHint: 'تھوڑا وقفہ کافی',
      mobilityHigh: 'زیادہ',
      mobilityHighHint: 'پارک و گلیاں ٹھیک',
      foodPreference: 'کھانے کی پسند',
      foodTraditional: 'روایتی (کڑاہی / تکہ)',
      foodFamilyDining: 'فیملی ریسٹورنٹ',
      foodChaiLight: 'چائے اور ہلکا ناشتہ',
      foodAny: 'لچکدار / بہترین قیمت',
      startTime: 'شروع ہونے کا وقت',
      outingDate: 'سیر کی تاریخ (پیشکش چیک)',
      languageLabel: 'زبان اور سلام',
      planButton: 'دن کا منصوبہ بنائیں',
      planningButton: 'چیکنگ جاری ہے...',
      rainButton: 'دوپہر کی تبدیلی: بارش اور جلدی بندش',
      replanningButton: 'انڈور دوپہر ترتیب دی جا رہی ہے...',
      budgetRangeHint: 'سلائیڈر حد: 2,000 – 20,000 روپے',
    },
    reasoning: {
      title: 'ایجنٹ کے استدلال کے مراحل',
      replanTitle: 'بارش ری پلان کے مراحل',
      inspectAll: 'تمام تفصیلات دیکھیں',
      collapseAll: 'تفصیلات بند کریں',
      stepsMeta: 'تصدیق شدہ مراحل · 2 ڈیٹا ذرائع چیک کیے گئے',
    },
    plans: {
      heading: 'دو اوقات والے منصوبوں کا موازنہ',
      recommended: 'تجویز کردہ منصوبہ',
      alternative: 'متبادل منصوبہ',
      overBudgetOption: 'بجٹ سے زیادہ',
      approved: 'منظور شدہ',
      finalCost: 'حتمی خرچ',
      budgetLeft: 'باقی بجٹ',
      overBy: 'اضافی خرچ',
      offersSaved: 'بچت',
      travelStops: 'سفر اور مقامات',
      indoorOutdoor: 'انڈور / آؤٹ ڈور',
      rawSubtotal: 'اصل رقم',
      transportNote: 'سفر کا کرایہ شامل نہیں',
      viewTimeline: 'ٹائم لائن دیکھیں',
      viewingTimeline: 'ٹائم لائن کھلی ہے',
      approvePlanA: 'منصوبہ A منظور کریں',
      approvePlanB: 'منصوبہ B منظور کریں',
      finalised: 'حتمی',
      overBudgetDisabled: 'بجٹ سے زیادہ',
      noPlanFitsTitle: 'کوئی منصوبہ اس بجٹ میں نہیں آتا',
      noPlanFitsBody: 'مفت اور کم خرچ مقامات کے باوجود کل خرچ آپ کے بجٹ سے زیادہ ہے۔ براہ کرم بجٹ بڑھائیں یا افراد کی تعداد کم کریں۔',
      simulateRain: 'بارش اور بندش چلائیں',
      approveCta: 'منصوبہ منظور کریں',
      planApproved: 'منظور شدہ',
      promptLabel: 'براہ کرم نیچے دیے گئے دونوں منصوبوں کا جائزہ لیں اور حتمی شکل دینے سے پہلے ایک کی منظوری دیں۔',
      finalisedNotice: 'منصوبہ حتمی ہو گیا ہے۔ آپ نیچے موسم کی تبدیلی بھی آزما سکتے ہیں۔',
    },
    budgetBar: {
      label: 'بجٹ کی تقسیم',
      revisedLabel: 'نظرثانی شدہ انڈور بجٹ',
      entry: 'داخلہ فیس',
      food: 'کھانا اور چائے',
      saved: 'بچت',
      remaining: 'باقی',
      overBudgetBy: 'بجٹ سے زیادہ',
      transportExcluded: 'سواری/کرایہ شامل نہیں',
    },
    replan: {
      whatChanged: 'کیا تبدیل ہوا اور کیوں',
      originalCost: 'پہلا خرچ',
      revisedCost: 'نیا خرچ',
      costChange: 'خرچ میں تبدیلی',
      budgetRemaining: 'باقی بجٹ',
      noChange: 'کوئی تبدیلی نہیں',
      backToOriginal: 'اصل منصوبے پر واپس',
      revisedTimeline: 'نظرثانی شدہ ٹائم لائن',
      rejectedOptions: 'مسترد شدہ دوپہر کے مقامات',
      approveRevised: 'نیا منصوبہ منظور کریں',
      revisedApproved: 'نیا منصوبہ منظور شدہ',
      retryButton: 'دوبارہ کوشش کریں',
      retryPlanError: 'اس وقت پلانر سروس سے رابطہ نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔',
      retryReplanError: 'بارش کے مطابق نیا منصوبہ بنانے میں مسئلہ آیا۔ براہ کرم دوبارہ کوشش کریں۔',
    },
    sources: {
      heading: 'ڈیٹا ذرائع اور جانچ',
      offersTab: 'پیشکشیں',
      placesTab: 'مقامات',
      travelTab: 'سفر کا وقت',
      rejectionsTab: 'مسترد مقامات',
    },
    actions: {
      copyItinerary: 'کاپی کریں',
      copied: 'کاپی ہو گیا',
      print: 'پرنٹ کریں',
    },
  },
  Pashto: {
    isRtl: true,
    nav: {
      planner: 'پلانر',
      reasoning: 'پړاوونه',
      plans: 'پلانونه',
      sources: 'سرچینې',
      testScenario: 'ټېسټ بېلګه',
    },
    hero: {
      eyebrow: 'GDG BuildSprint · سیمه‌ییزې تجربې · یوازې فرضي ډاټا',
      greeting: 'پېښور ته ښه راغلاست — راځئ ستاسو د کورنۍ لپاره یوه ارامه او خوندوره ورځ پلان کړو.',
      subtitle: 'د تایید مخکې د ځایونو وختونه، سفر، د مشرانو اسانتیا او تخفیفونه چک شوي دي.',
      venuesCount: '10 د پېښور ځایونه',
      offersCount: '3 تخفیفونه',
      languagesCount: '4 ژبې',
      approvalGate: 'د انسان تایید اړین دی',
    },
    form: {
      heading: 'د کورنۍ معلومات',
      subtext: 'یوازې فرضي ډاټا · هېڅ شخصي معلومات نه خوندي کېږي',
      loadDemo: 'ډیمو راوړل',
      familySize: 'د کورنۍ غړي',
      children: 'ماشومان',
      budgetLabel: 'ټوله بودیجه (روپۍ)',
      grandparentMobility: 'د مشر د ګرځېدو توان',
      mobilityLow: 'لږ',
      mobilityLowHint: 'لرې نشي تللای',
      mobilityMedium: 'منځنی',
      mobilityMediumHint: 'لږ وقفه سمه ده',
      mobilityHigh: 'زیات',
      mobilityHighHint: 'پارکونه سم دي',
      foodPreference: 'د خوړو خوښه',
      foodTraditional: 'دودیز (کړاهي / تکه)',
      foodFamilyDining: 'فیملي رستورانت',
      foodChaiLight: 'چای او سپک خواړه',
      foodAny: 'مناسب قیمت',
      startTime: 'د پیل وخت',
      outingDate: 'د سفر نېټه',
      languageLabel: 'ژبه او هرکلی',
      planButton: 'د ورځې پلان جوړول',
      planningButton: 'پړاوونه چک کېږي...',
      rainButton: 'د غرمې بدلون: باران او ژر تړل',
      replanningButton: 'سرپټی ماسپښین جوړېږي...',
      budgetRangeHint: 'سلایډر حد: 2,000 – 20,000 روپۍ',
    },
    reasoning: {
      title: 'د ایجنټ د فکر پړاوونه',
      replanTitle: 'د باران ری پلان پړاوونه',
      inspectAll: 'ټول جزییات وګورئ',
      collapseAll: 'جزییات بند کړئ',
      stepsMeta: 'تایید شوي پړاوونه · 2 ډاټا سرچینې',
    },
    plans: {
      heading: 'دوه وخت‌لرونکي پلانونه پرتله کړئ',
      recommended: 'وړاندیز شوی پلان',
      alternative: 'بدیل پلان',
      overBudgetOption: 'له بودیجې زیات',
      approved: 'تایید شوی',
      finalCost: 'وروستی لګښت',
      budgetLeft: 'پاتې بودیجه',
      overBy: 'زیات لګښت',
      offersSaved: 'سپما',
      travelStops: 'سفر او تمځایونه',
      indoorOutdoor: 'سرپټی / بهر',
      rawSubtotal: 'اصلي لګښت',
      transportNote: 'د موټر کرایه نشته',
      viewTimeline: 'مهالوېش وګورئ',
      viewingTimeline: 'مهالوېش پرانیستی',
      approvePlanA: 'پلان A تایید کړئ',
      approvePlanB: 'پلان B تایید کړئ',
      finalised: 'نهایی',
      overBudgetDisabled: 'له بودیجې زیات',
      noPlanFitsTitle: 'هېڅ پلان په دې بودیجه کې نه ځایېږي',
      noPlanFitsBody: 'د ارزانه او وړیا ځایونو سره سره لګښت له بودیجې زیات دی. مهرباني وکړئ بودیجه زیاته کړئ یا غړي کم کړئ.',
      simulateRain: 'باران او تړل وازمایئ',
      approveCta: 'پلان تایید کړئ',
      planApproved: 'تایید شو',
      promptLabel: 'مهرباني وکړئ لاندې دواړه پلانونه وګورئ او د نهایی کولو دمخه یو تایید کړئ.',
      finalisedNotice: 'پلان نهایی شو. تاسو کولی شئ د باران بدلون هم وازمایئ.',
    },
    budgetBar: {
      label: 'د بودیجې وېش',
      revisedLabel: 'نوی سرپټی پلان بودیجه',
      entry: 'د ننوتلو فیس',
      food: 'خواړه او چای',
      saved: 'سپما',
      remaining: 'پاتې',
      overBudgetBy: 'له بودیجې زیات',
      transportExcluded: 'د ټرانسپورټ لګښت شامل نه دی',
    },
    replan: {
      whatChanged: 'څه بدل شول او ولې',
      originalCost: 'مخکینی لګښت',
      revisedCost: 'نوی لګښت',
      costChange: 'د لګښت بدلون',
      budgetRemaining: 'پاتې بودیجه',
      noChange: 'بدلون نشته',
      backToOriginal: 'اصلي پلان ته بېرته',
      revisedTimeline: 'نوی مهالوېش',
      rejectedOptions: 'رد شوي ځایونه',
      approveRevised: 'نوی پلان تایید کړئ',
      revisedApproved: 'نوی پلان تایید شو',
      retryButton: 'بیا هڅه وکړئ',
      retryPlanError: 'د پلانر سروس سره اړیکه ونه شوه. مهرباني وکړئ بیا هڅه وکړئ.',
      retryReplanError: 'د باران پلان بیا جوړ نشو. مهرباني وکړئ بیا هڅه وکړئ.',
    },
    sources: {
      heading: 'ډاټا سرچینې او چکونه',
      offersTab: 'تخفیفونه',
      placesTab: 'ځایونه',
      travelTab: 'د سفر وخت',
      rejectionsTab: 'رد شوي',
    },
    actions: {
      copyItinerary: 'کاپي کول',
      copied: 'کاپي شو',
      print: 'چاپول',
    },
  },
  'Roman Urdu': {
    isRtl: false,
    nav: {
      planner: 'Planner',
      reasoning: 'Steps',
      plans: 'Plans',
      sources: 'Sources',
      testScenario: 'Test Scenario',
    },
    hero: {
      eyebrow: 'GDG BuildSprint · Local Experiences · Sirf Mock Data',
      greeting: 'Peshawar mein khush amdeed — aayein aap ke family ke liye aik pur-sukoon aur yaadgar din plan karein.',
      subtitle: 'Approval se pehle timing, travel time, walking ease aur offers ki poori tasdeeq ki gayi hai.',
      venuesCount: '10 Peshawar jaghein',
      offersCount: '3 checked offers',
      languagesCount: '4 zubanein',
      approvalGate: 'Human approval zaroori',
    },
    form: {
      heading: 'Family ki tafseelat',
      subtext: 'Sirf mock data · Koi personal record save nahi hota',
      loadDemo: 'Demo load karein',
      familySize: 'Family members',
      children: 'Bachay',
      budgetLabel: 'Kul budget (PKR)',
      grandparentMobility: 'Buzurg ki chalne ki sahulat',
      mobilityLow: 'Kam',
      mobilityLowHint: 'Zyada chalna mushkil',
      mobilityMedium: 'Darmiyana',
      mobilityMediumHint: 'Chhoti break ok',
      mobilityHigh: 'Zyada',
      mobilityHighHint: 'Parks & galiyan ok',
      foodPreference: 'Khane ki pasand',
      foodTraditional: 'Traditional (Karahi / Tikka)',
      foodFamilyDining: 'Family Restaurant Dining',
      foodChaiLight: 'Chai & halka snack',
      foodAny: 'Flexible / Best value',
      startTime: 'Shuru ka waqt',
      outingDate: 'Outing tareekh (offer check)',
      languageLabel: 'Zuban aur salaam',
      planButton: 'Family Day Plan Karein',
      planningButton: 'Agent checks chal rahe hain...',
      rainButton: 'Dopahar change: Barish aur jaldi bandish',
      replanningButton: 'Indoor dopahar ban rahi hai...',
      budgetRangeHint: 'Slider range: Rs 2,000 – Rs 20,000',
    },
    reasoning: {
      title: 'Agent ke reasoning steps',
      replanTitle: 'Barish replan ke steps',
      inspectAll: 'Sab details dekhein',
      collapseAll: 'Details band karein',
      stepsMeta: 'verified steps · 2 data sources check hue (Places, Offers)',
    },
    plans: {
      heading: 'Do timed plans ka muqabla',
      recommended: 'Tajweez karda plan',
      alternative: 'Doosra option',
      overBudgetOption: 'Budget se zyada',
      approved: 'Approved',
      finalCost: 'Final kharch',
      budgetLeft: 'Baqi budget',
      overBy: 'Budget se upar',
      offersSaved: 'Bachat',
      travelStops: 'Safar aur stops',
      indoorOutdoor: 'Indoor / Outdoor',
      rawSubtotal: 'Asal raqam',
      transportNote: 'Sawari/kiraya shamil nahi',
      viewTimeline: 'Timeline dekhein',
      viewingTimeline: 'Timeline khuli hai',
      approvePlanA: 'Plan A approve karein',
      approvePlanB: 'Plan B approve karein',
      finalised: 'Finalised',
      overBudgetDisabled: 'Budget se zyada',
      noPlanFitsTitle: 'Is budget mein koi plan fit nahi hota',
      noPlanFitsBody: 'Free aur sasti jagahon ke bawajood kul kharch budget se upar hai. Meherbani kar ke budget barhayein ya members kam karein.',
      simulateRain: 'Barish aur bandish test karein',
      approveCta: 'Plan Approve Karein',
      planApproved: 'Plan Approved',
      promptLabel: 'Meherbani kar ke neeche dono timed plans dekh lein aur finalise karne se pehle ek approve karein.',
      finalisedNotice: 'Plan finalise ho gaya hai. Aap neeche barish ka change bhi test kar sakte hain.',
    },
    budgetBar: {
      label: 'Budget ka hisab',
      revisedLabel: 'Naya indoor budget hisab',
      entry: 'Entry fee',
      food: 'Khana aur chai',
      saved: 'Bachat',
      remaining: 'baqi',
      overBudgetBy: 'Budget se zyada',
      transportExcluded: 'Transport kiraya shamil nahi',
    },
    replan: {
      whatChanged: 'Kya badla aur kyun',
      originalCost: 'Pehle kharch',
      revisedCost: 'Naya kharch',
      costChange: 'Kharch mein farq',
      budgetRemaining: 'Baqi budget',
      noChange: 'Koi farq nahi',
      backToOriginal: 'Original plan par wapis',
      revisedTimeline: 'Nayi timeline',
      rejectedOptions: 'Reject hue dopahar options',
      approveRevised: 'Revised Plan Approve Karein',
      revisedApproved: 'Revised Plan Approved',
      retryButton: 'Dobara koshish karein',
      retryPlanError: 'Abhi planner service se rabta nahi ho saka. Meherbani kar ke dobara koshish karein.',
      retryReplanError: 'Barish ke mutabiq plan rebuild nahi ho saka. Meherbani kar ke dobara try karein.',
    },
    sources: {
      heading: 'Data sources aur checks',
      offersTab: 'Offers',
      placesTab: 'Places',
      travelTab: 'Travel Times',
      rejectionsTab: 'Rejections',
    },
    actions: {
      copyItinerary: 'Copy karein',
      copied: 'Copy ho gaya',
      print: 'Print karein',
    },
  },
};
