import { Language } from '../../../models/User';
import { McpBenefit } from './mcp-benefit.type';

export const mcpBenefits: McpBenefit[] = [
  {
    id: 'sal-klita',
    category: 'absorption',
    benefitName: {
      [Language.FRENCH]: "Panier d'absorption (Sal Klita)",
      [Language.RUSSIAN]: 'Корзина абсорбции (Саль Клита)',
      [Language.US]: 'Absorption Basket (Sal Klita)',
    },
    description: {
      [Language.FRENCH]:
        'Aide financière versée aux nouveaux immigrants pour faciliter leur intégration.',
      [Language.RUSSIAN]:
        'Финансовая помощь для новых иммигрантов для облегчения их интеграции.',
      [Language.US]:
        'Financial assistance provided to new immigrants to facilitate their integration.',
    },
    eligibility: {
      [Language.FRENCH]: [
        'Nouvel immigrant (Oleh Chadash)',
        "Arrivé en Israël avec un visa d'Aliya",
        "Demande dans les 12 mois suivant l'arrivée",
      ],
      [Language.RUSSIAN]: [
        'Новый иммигрант (Оле Хадаш)',
        'Прибыл в Израиль с визой Алия',
        'Подать заявление в течение 12 месяцев после прибытия',
      ],
      [Language.US]: [
        'New immigrant (Oleh Chadash)',
        'Arrived in Israel with Aliyah visa',
        'Apply within 12 months of arrival',
      ],
    },
    amount: {
      [Language.FRENCH]:
        'Variable selon la situation familiale (~18,000-60,000 NIS)',
      [Language.RUSSIAN]:
        'Варьируется в зависимости от семейной ситуации (~18,000-60,000 шекелей)',
      [Language.US]: 'Varies by family situation (~18,000-60,000 NIS)',
    },
    duration: {
      [Language.FRENCH]: 'Versé sur 6-12 mois',
      [Language.RUSSIAN]: 'Выплачивается в течение 6-12 месяцев',
      [Language.US]: 'Paid over 6-12 months',
    },
    howToApply: {
      [Language.FRENCH]: [
        "Contacter le Ministère de l'Aliyah et de l'Intégration",
        'Remplir le formulaire en ligne',
        'Fournir les documents requis (passeport, Teudat Zehut)',
        'Ouvrir un compte bancaire israélien',
      ],
      [Language.RUSSIAN]: [
        'Свяжитесь с Министерством Алии и интеграции',
        'Заполните онлайн-форму',
        'Предоставьте необходимые документы (паспорт, Теудат Зеут)',
        'Откройте израильский банковский счет',
      ],
      [Language.US]: [
        'Contact the Ministry of Aliyah and Integration',
        'Fill out the online form',
        'Provide required documents (passport, Teudat Zehut)',
        'Open an Israeli bank account',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Faites la demande dès que possible',
        "Le montant varie selon l'âge et la situation familiale",
        "Peut être combiné avec d'autres avantages",
      ],
      [Language.RUSSIAN]: [
        'Подайте заявление как можно скорее',
        'Сумма варьируется в зависимости от возраста и семейной ситуации',
        'Можно комбинировать с другими льготами',
      ],
      [Language.US]: [
        'Apply as soon as possible',
        'Amount varies by age and family situation',
        'Can be combined with other benefits',
      ],
    },
    website: 'https://www.gov.il/he/service/sal_klita_request',
    phone: '*3450',
  },
  {
    id: 'tax-benefits',
    category: 'tax',
    benefitName: {
      [Language.FRENCH]: 'Avantages fiscaux Oleh Chadash',
      [Language.RUSSIAN]: 'Налоговые льготы Оле Хадаш',
      [Language.US]: 'Oleh Chadash Tax Benefits',
    },
    description: {
      [Language.FRENCH]:
        'Exonérations fiscales pour les nouveaux immigrants pendant une période déterminée.',
      [Language.RUSSIAN]:
        'Налоговые льготы для новых иммигрантов на определенный период.',
      [Language.US]:
        'Tax exemptions for new immigrants for a determined period.',
    },
    eligibility: {
      [Language.FRENCH]: [
        'Statut Oleh Chadash (10 premières années)',
        'Applicable aux revenus étrangers',
        'Réductions sur certains revenus locaux',
      ],
      [Language.RUSSIAN]: [
        'Статус Оле Хадаш (первые 10 лет)',
        'Применимо к иностранным доходам',
        'Льготы на определенные местные доходы',
      ],
      [Language.US]: [
        'Oleh Chadash status (first 10 years)',
        'Applicable to foreign income',
        'Reductions on certain local income',
      ],
    },
    amount: {
      [Language.FRENCH]:
        'Exonération totale sur revenus étrangers pendant 10 ans',
      [Language.RUSSIAN]:
        'Полное освобождение от налогов на иностранные доходы в течение 10 лет',
      [Language.US]: 'Full exemption on foreign income for 10 years',
    },
    duration: {
      [Language.FRENCH]: "10 ans à partir de l'Aliya",
      [Language.RUSSIAN]: '10 лет с момента Алии',
      [Language.US]: '10 years from Aliyah',
    },
    howToApply: {
      [Language.FRENCH]: [
        'Déclaration automatique avec statut Oleh Chadash',
        'Consulter un expert-comptable spécialisé',
        'Soumettre le formulaire approprié lors de la déclaration fiscale',
      ],
      [Language.RUSSIAN]: [
        'Автоматическая декларация со статусом Оле Хадаш',
        'Проконсультируйтесь со специализированным бухгалтером',
        'Подайте соответствующую форму при подаче налоговой декларации',
      ],
      [Language.US]: [
        'Automatic declaration with Oleh Chadash status',
        'Consult a specialized accountant',
        'Submit appropriate form during tax filing',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Conservez tous les documents prouvant vos revenus étrangers',
        'Consultez un fiscaliste pour maximiser les avantages',
        "Le statut commence à la date de l'Aliya, pas à l'arrivée",
      ],
      [Language.RUSSIAN]: [
        'Сохраняйте все документы, подтверждающие иностранный доход',
        'Проконсультируйтесь с налоговым специалистом для максимизации льгот',
        'Статус начинается с даты Алии, а не с даты прибытия',
      ],
      [Language.US]: [
        'Keep all documents proving foreign income',
        'Consult a tax specialist to maximize benefits',
        'Status starts from Aliyah date, not arrival date',
      ],
    },
    website: 'https://www.gov.il/en/service/tax_benefits_for_new_immigrants',
    phone: '*4954',
  },
  {
    id: 'health-insurance',
    category: 'health',
    benefitName: {
      [Language.FRENCH]: 'Assurance maladie gratuite',
      [Language.RUSSIAN]: 'Бесплатное медицинское страхование',
      [Language.US]: 'Free Health Insurance',
    },
    description: {
      [Language.FRENCH]:
        'Couverture santé de base gratuite pendant la première année.',
      [Language.RUSSIAN]:
        'Бесплатное базовое медицинское обслуживание в течение первого года.',
      [Language.US]: 'Free basic health coverage for the first year.',
    },
    eligibility: {
      [Language.FRENCH]: [
        'Tous les nouveaux immigrants',
        "Valable 1 an à partir de l'arrivée",
      ],
      [Language.RUSSIAN]: [
        'Все новые иммигранты',
        'Действует 1 год с момента прибытия',
      ],
      [Language.US]: ['All new immigrants', 'Valid for 1 year from arrival'],
    },
    amount: {
      [Language.FRENCH]: 'Couverture de base complète gratuite',
      [Language.RUSSIAN]: 'Полное базовое покрытие бесплатно',
      [Language.US]: 'Full basic coverage free',
    },
    duration: {
      [Language.FRENCH]: '12 mois',
      [Language.RUSSIAN]: '12 месяцев',
      [Language.US]: '12 months',
    },
    howToApply: {
      [Language.FRENCH]: [
        "S'inscrire auprès d'une Kupat Cholim (caisse maladie)",
        'Présenter le Teudat Zehut',
        'Choisir parmi: Clalit, Maccabi, Meuhedet, ou Leumit',
      ],
      [Language.RUSSIAN]: [
        'Зарегистрируйтесь в Купат Холим (больничная касса)',
        'Предъявите Теудат Зеут',
        'Выберите из: Клалит, Маккаби, Меухедет или Леумит',
      ],
      [Language.US]: [
        'Register with a Kupat Cholim (health fund)',
        'Present Teudat Zehut',
        'Choose from: Clalit, Maccabi, Meuhedet, or Leumit',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Inscrivez-vous immédiatement après avoir reçu la Teudat Zehut',
        'Après 1 an, vous paierez selon vos revenus',
        "L'assurance complémentaire est recommandée",
      ],
      [Language.RUSSIAN]: [
        'Зарегистрируйтесь сразу после получения Теудат Зеут',
        'Через 1 год будете платить в зависимости от дохода',
        'Дополнительное страхование рекомендуется',
      ],
      [Language.US]: [
        'Register immediately after receiving Teudat Zehut',
        "After 1 year, you'll pay based on income",
        'Supplemental insurance is recommended',
      ],
    },
  },
  {
    id: 'ulpan',
    category: 'education',
    benefitName: {
      [Language.FRENCH]: "Cours d'hébreu gratuits (Ulpan)",
      [Language.RUSSIAN]: 'Бесплатные курсы иврита (Ульпан)',
      [Language.US]: 'Free Hebrew Classes (Ulpan)',
    },
    description: {
      [Language.FRENCH]:
        "Cours intensifs d'hébreu gratuits pour les nouveaux immigrants.",
      [Language.RUSSIAN]:
        'Бесплатные интенсивные курсы иврита для новых иммигрантов.',
      [Language.US]: 'Free intensive Hebrew courses for new immigrants.',
    },
    eligibility: {
      [Language.FRENCH]: [
        'Tous les nouveaux immigrants',
        "Valable dans les 3 ans suivant l'Aliya",
      ],
      [Language.RUSSIAN]: [
        'Все новые иммигранты',
        'Действует в течение 3 лет после Алии',
      ],
      [Language.US]: ['All new immigrants', 'Valid within 3 years of Aliyah'],
    },
    amount: {
      [Language.FRENCH]: '5-10 mois de cours gratuits',
      [Language.RUSSIAN]: '5-10 месяцев бесплатных занятий',
      [Language.US]: '5-10 months of free classes',
    },
    duration: {
      [Language.FRENCH]: 'Variable (Ulpan intensif: 5 mois)',
      [Language.RUSSIAN]: 'Варьируется (интенсивный Ульпан: 5 месяцев)',
      [Language.US]: 'Varies (Intensive Ulpan: 5 months)',
    },
    howToApply: {
      [Language.FRENCH]: [
        "Contacter le Ministère de l'Aliyah",
        "S'inscrire via votre municipalité",
        'Choisir entre Ulpan intensif ou du soir',
      ],
      [Language.RUSSIAN]: [
        'Свяжитесь с Министерством Алии',
        'Зарегистрируйтесь через свой муниципалитет',
        'Выберите между интенсивным или вечерним Ульпаном',
      ],
      [Language.US]: [
        'Contact Ministry of Aliyah',
        'Register via your municipality',
        'Choose between intensive or evening Ulpan',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        "L'Ulpan intensif offre aussi une allocation mensuelle",
        'Les cours du soir permettent de travailler en parallèle',
        "Certains Ulpans offrent la garde d'enfants",
      ],
      [Language.RUSSIAN]: [
        'Интенсивный Ульпан также предоставляет ежемесячную стипендию',
        'Вечерние занятия позволяют работать параллельно',
        'Некоторые Ульпаны предлагают присмотр за детьми',
      ],
      [Language.US]: [
        'Intensive Ulpan also provides monthly stipend',
        'Evening classes allow working in parallel',
        'Some Ulpans offer childcare',
      ],
    },
    website: 'https://www.gov.il/en/service/ulpan_registration',
  },
  {
    id: 'customs-exemption',
    category: 'customs',
    benefitName: {
      [Language.FRENCH]: 'Exonération douanière (Ptor Meches)',
      [Language.RUSSIAN]: 'Таможенное освобождение (Птор Мехес)',
      [Language.US]: 'Customs Exemption (Ptor Meches)',
    },
    description: {
      [Language.FRENCH]:
        'Importation de biens personnels et achat de véhicule sans taxes.',
      [Language.RUSSIAN]:
        'Ввоз личных вещей и покупка транспортного средства без уплаты налогов.',
      [Language.US]:
        'Import personal belongings and purchase vehicle tax-free.',
    },
    eligibility: {
      [Language.FRENCH]: [
        'Nouveaux immigrants',
        "Valable dans les 3 ans suivant l'Aliya",
        'Une seule fois par personne',
      ],
      [Language.RUSSIAN]: [
        'Новые иммигранты',
        'Действует в течение 3 лет после Алии',
        'Один раз на человека',
      ],
      [Language.US]: [
        'New immigrants',
        'Valid within 3 years of Aliyah',
        'One-time per person',
      ],
    },
    amount: {
      [Language.FRENCH]: 'Exonération totale de TVA et taxes douanières',
      [Language.RUSSIAN]: 'Полное освобождение от НДС и таможенных пошлин',
      [Language.US]: 'Full exemption from VAT and customs duties',
    },
    duration: {
      [Language.FRENCH]: "3 ans à partir de l'Aliya",
      [Language.RUSSIAN]: '3 года с момента Алии',
      [Language.US]: '3 years from Aliyah',
    },
    howToApply: {
      [Language.FRENCH]: [
        "Demander le certificat Ptor Meches au Ministère de l'Aliyah",
        "Présenter lors de l'achat ou de l'importation",
        'Pour véhicule: coordination avec le concessionnaire',
      ],
      [Language.RUSSIAN]: [
        'Запросите сертификат Птор Мехес в Министерстве Алии',
        'Предъявите при покупке или ввозе',
        'Для транспортного средства: координация с дилером',
      ],
      [Language.US]: [
        'Request Ptor Meches certificate from Ministry of Aliyah',
        'Present during purchase or import',
        'For vehicle: coordinate with dealer',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        "Économies significatives sur l'achat d'une voiture",
        "Planifiez l'importation de vos biens personnels",
        'Le véhicule ne peut être vendu pendant 4 ans',
      ],
      [Language.RUSSIAN]: [
        'Значительная экономия при покупке автомобиля',
        'Спланируйте ввоз личных вещей',
        'Транспортное средство нельзя продавать в течение 4 лет',
      ],
      [Language.US]: [
        'Significant savings on car purchase',
        'Plan your personal belongings import',
        'Vehicle cannot be sold for 4 years',
      ],
    },
  },
];
