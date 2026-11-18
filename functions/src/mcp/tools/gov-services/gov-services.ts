import { Language } from '../../../models/User';
import { McpGovService } from './mcp-gov-service.type';

export const mcpGovServices: McpGovService[] = [
  {
    id: 'teudat-zehut',
    category: 'identity',
    serviceName: {
      [Language.FRENCH]: "Carte d'identité israélienne (Teudat Zehut)",
      [Language.RUSSIAN]: 'Израильское удостоверение личности (Теудат Зеут)',
      [Language.US]: 'Israeli ID Card (Teudat Zehut)',
    },
    ministry: {
      [Language.FRENCH]: "Ministère de l'Intérieur (Misrad Hapnim)",
      [Language.RUSSIAN]: 'Министерство внутренних дел (Мисрад ха-Пним)',
      [Language.US]: 'Ministry of Interior (Misrad Hapnim)',
    },
    description: {
      [Language.FRENCH]:
        "Obtenir votre carte d'identité israélienne, document essentiel pour tous les résidents.",
      [Language.RUSSIAN]:
        'Получение израильского удостоверения личности, обязательного документа для всех жителей.',
      [Language.US]:
        'Get your Israeli ID card, essential document for all residents.',
    },
    requiredDocs: {
      [Language.FRENCH]: [
        'Passeport',
        "Visa d'Oleh",
        'Justificatif de domicile',
        "Photos d'identité",
      ],
      [Language.RUSSIAN]: [
        'Паспорт',
        'Виза репатрианта',
        'Подтверждение адреса',
        'Фотографии на документы',
      ],
      [Language.US]: ['Passport', 'Oleh visa', 'Proof of address', 'ID photos'],
    },
    appointmentRequired: true,
    appointmentLink: 'https://myvisit.com/#!/home/site/mip',
    avgWaitTime: {
      [Language.FRENCH]: '2-4 semaines',
      [Language.RUSSIAN]: '2-4 недели',
      [Language.US]: '2-4 weeks',
    },
    tips: {
      [Language.FRENCH]: [
        'Apportez les originaux ET les copies',
        'Arrivez 15 minutes en avance',
        'Vérifiez que votre nom est orthographié correctement',
      ],
      [Language.RUSSIAN]: [
        'Принесите оригиналы И копии',
        'Приходите за 15 минут до назначенного времени',
        'Проверьте правильность написания вашего имени',
      ],
      [Language.US]: [
        'Bring originals AND copies',
        'Arrive 15 minutes early',
        'Verify your name spelling is correct',
      ],
    },
    phone: '*3450',
  },
  {
    id: 'bituach-leumi',
    category: 'social-security',
    serviceName: {
      [Language.FRENCH]: 'Assurance Nationale (Bituach Leumi)',
      [Language.RUSSIAN]: 'Национальное страхование (Битуах Леуми)',
      [Language.US]: 'National Insurance (Bituach Leumi)',
    },
    ministry: {
      [Language.FRENCH]: "Institut National d'Assurance",
      [Language.RUSSIAN]: 'Институт национального страхования',
      [Language.US]: 'National Insurance Institute',
    },
    description: {
      [Language.FRENCH]:
        'Inscription à la sécurité sociale israélienne pour les allocations familiales, chômage, maternité, etc.',
      [Language.RUSSIAN]:
        'Регистрация в израильской системе социального обеспечения для получения детских пособий, пособий по безработице, материнства и т.д.',
      [Language.US]:
        'Register for Israeli social security for child allowances, unemployment, maternity benefits, etc.',
    },
    requiredDocs: {
      [Language.FRENCH]: [
        'Teudat Zehut',
        'Justificatif de domicile',
        'Détails du compte bancaire',
      ],
      [Language.RUSSIAN]: [
        'Теудат Зеут',
        'Подтверждение адреса',
        'Банковские реквизиты',
      ],
      [Language.US]: [
        'Teudat Zehut',
        'Proof of address',
        'Bank account details',
      ],
    },
    appointmentRequired: false,
    website: 'https://www.btl.gov.il',
    avgWaitTime: {
      [Language.FRENCH]: 'Immédiat (en ligne possible)',
      [Language.RUSSIAN]: 'Немедленно (возможна онлайн-регистрация)',
      [Language.US]: 'Immediate (online possible)',
    },
    tips: {
      [Language.FRENCH]: [
        'Peut être fait en ligne',
        'Inscription obligatoire dans les 30 jours',
        'Services en anglais disponibles',
      ],
      [Language.RUSSIAN]: [
        'Можно сделать онлайн',
        'Обязательная регистрация в течение 30 дней',
        'Доступны услуги на английском языке',
      ],
      [Language.US]: [
        'Can be done online',
        'Mandatory registration within 30 days',
        'English services available',
      ],
    },
    phone: '*6050',
  },
  {
    id: 'tax-number',
    category: 'tax',
    serviceName: {
      [Language.FRENCH]: 'Numéro fiscal (Mispar Osek)',
      [Language.RUSSIAN]: 'Налоговый номер (Миспар Осек)',
      [Language.US]: 'Tax Number (Mispar Osek)',
    },
    ministry: {
      [Language.FRENCH]: 'Autorité des Impôts (Mas Hachnasa)',
      [Language.RUSSIAN]: 'Налоговое управление (Мас ха-Ахнаса)',
      [Language.US]: 'Tax Authority (Mas Hachnasa)',
    },
    description: {
      [Language.FRENCH]:
        'Obtenir un numéro fiscal pour les travailleurs indépendants ou entreprises.',
      [Language.RUSSIAN]:
        'Получение налогового номера для самозанятых или предприятий.',
      [Language.US]: 'Get a tax number for self-employed or business purposes.',
    },
    requiredDocs: {
      [Language.FRENCH]: [
        'Teudat Zehut',
        "Description de l'activité",
        'Adresse professionnelle',
      ],
      [Language.RUSSIAN]: [
        'Теудат Зеут',
        'Описание деятельности',
        'Деловой адрес',
      ],
      [Language.US]: [
        'Teudat Zehut',
        'Business activity description',
        'Business address',
      ],
    },
    appointmentRequired: true,
    website: 'https://www.gov.il/he/service/self_employed_registration',
    avgWaitTime: {
      [Language.FRENCH]: '1-2 semaines',
      [Language.RUSSIAN]: '1-2 недели',
      [Language.US]: '1-2 weeks',
    },
    tips: {
      [Language.FRENCH]: [
        'Préparez une description claire de votre activité',
        'Un comptable peut aider avec cette démarche',
      ],
      [Language.RUSSIAN]: [
        'Подготовьте четкое описание вашей деятельности',
        'Бухгалтер может помочь с этим процессом',
      ],
      [Language.US]: [
        'Prepare a clear business activity description',
        'An accountant can help with this process',
      ],
    },
    phone: '*4954',
  },
  {
    id: 'arnona',
    category: 'municipal',
    serviceName: {
      [Language.FRENCH]: 'Taxe municipale (Arnona)',
      [Language.RUSSIAN]: 'Муниципальный налог (Арнона)',
      [Language.US]: 'Municipal Tax (Arnona)',
    },
    ministry: {
      [Language.FRENCH]: 'Municipalité locale',
      [Language.RUSSIAN]: 'Местный муниципалитет',
      [Language.US]: 'Local Municipality',
    },
    description: {
      [Language.FRENCH]:
        'Enregistrement et paiement de la taxe foncière municipale.',
      [Language.RUSSIAN]:
        'Регистрация и оплата муниципального налога на недвижимость.',
      [Language.US]: 'Register and pay municipal property tax.',
    },
    requiredDocs: {
      [Language.FRENCH]: [
        'Teudat Zehut',
        'Contrat de location ou titre de propriété',
        'Coordonnées bancaires pour prélèvement automatique',
      ],
      [Language.RUSSIAN]: [
        'Теудат Зеут',
        'Договор аренды или свидетельство о собственности',
        'Банковские реквизиты для прямого дебета',
      ],
      [Language.US]: [
        'Teudat Zehut',
        'Rental contract or property deed',
        'Bank details for direct debit',
      ],
    },
    appointmentRequired: false,
    avgWaitTime: {
      [Language.FRENCH]: 'Immédiat',
      [Language.RUSSIAN]: 'Немедленно',
      [Language.US]: 'Immediate',
    },
    tips: {
      [Language.FRENCH]: [
        'Configuration du prélèvement automatique pour éviter les pénalités',
        'Demandez une réduction si éligible (Oleh Chadash)',
        'Varie selon la ville',
      ],
      [Language.RUSSIAN]: [
        'Настройте прямое списание, чтобы избежать штрафов',
        'Спросите о скидке, если имеете право (Оле Хадаш)',
        'Варьируется в зависимости от города',
      ],
      [Language.US]: [
        'Set up direct debit to avoid penalties',
        'Ask for discount if eligible (Oleh Chadash)',
        'Varies by city',
      ],
    },
  },
  {
    id: 'driver-license',
    category: 'transportation',
    serviceName: {
      [Language.FRENCH]: 'Conversion du permis de conduire',
      [Language.RUSSIAN]: 'Конвертация водительских прав',
      [Language.US]: "Driver's License Conversion",
    },
    ministry: {
      [Language.FRENCH]: 'Ministère des Transports',
      [Language.RUSSIAN]: 'Министерство транспорта',
      [Language.US]: 'Ministry of Transportation',
    },
    description: {
      [Language.FRENCH]:
        'Convertir votre permis de conduire étranger en permis israélien.',
      [Language.RUSSIAN]:
        'Конвертация иностранных водительских прав на израильские.',
      [Language.US]:
        "Convert your foreign driver's license to an Israeli license.",
    },
    requiredDocs: {
      [Language.FRENCH]: [
        'Passeport',
        'Teudat Zehut',
        'Permis de conduire original',
        'Traduction officielle du permis',
        'Certificat médical',
        "Photo d'identité",
      ],
      [Language.RUSSIAN]: [
        'Паспорт',
        'Теудат Зеут',
        'Оригинал водительских прав',
        'Официальный перевод прав',
        'Медицинская справка',
        'Фотография на документы',
      ],
      [Language.US]: [
        'Passport',
        'Teudat Zehut',
        "Original driver's license",
        'Official translation of license',
        'Medical certificate',
        'ID photo',
      ],
    },
    appointmentRequired: true,
    website: 'https://www.gov.il/en/service/foreign_license_validation',
    avgWaitTime: {
      [Language.FRENCH]:
        '3-5 ans pour convertir (permis temporaire disponible)',
      [Language.RUSSIAN]: '3-5 лет для конвертации (доступные временные права)',
      [Language.US]: '3-5 years to convert (temporary license available)',
    },
    tips: {
      [Language.FRENCH]: [
        "Faites-le dans les 90 jours suivant l'arrivée",
        'Un permis temporaire est valable 5 ans',
        "Certains pays nécessitent de repasser l'examen",
      ],
      [Language.RUSSIAN]: [
        'Сделайте это в течение 90 дней после прибытия',
        'Временные права действительны 5 лет',
        'Некоторые страны требуют повторной сдачи экзамена',
      ],
      [Language.US]: [
        'Do it within 90 days of arrival',
        'Temporary license is valid for 5 years',
        'Some countries require retaking the test',
      ],
    },
  },
];
