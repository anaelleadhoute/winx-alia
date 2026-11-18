import { Language } from '../../../models/User';
import { McpBankingInfo } from './mcp-banking.type';

export const mcpBankingInfo: McpBankingInfo[] = [
  {
    id: 'account-opening',
    category: 'setup',
    title: {
      [Language.FRENCH]: 'Ouvrir un compte bancaire',
      [Language.US]: 'Opening a Bank Account',
      [Language.RUSSIAN]: 'Открыть банковский счет',
    },
    description: {
      [Language.FRENCH]:
        'Processus et documents nécessaires pour ouvrir un compte en Israël.',
      [Language.US]:
        'Process and required documents to open an account in Israel.',
      [Language.RUSSIAN]:
        'Процесс и необходимые документы для открытия счета в Израиле.',
    },
    details: {
      [Language.FRENCH]: [
        'Documents requis: Passeport, Teudat Zehut, justificatif de domicile',
        "Possibilité d'ouvrir avant l'arrivée (certaines banques)",
        'Rendez-vous généralement nécessaire',
        'Compte ouvert le jour même dans la plupart des cas',
        'Carte de débit fournie immédiatement',
      ],
      [Language.US]: [
        'Required documents: Passport, Teudat Zehut, proof of address',
        'Can open before arrival (some banks)',
        'Appointment usually required',
        'Account opened same day in most cases',
        'Debit card provided immediately',
      ],
      [Language.RUSSIAN]: [
        'Необходимые документы: паспорт, тудат зехут, подтверждение проживания',
        'Можно открыть до прибытия (некоторые банки)',
        'Прием обычно требуется',
        'Счет открыт тот же день в большинстве случаев',
        'Кредитная карта предоставляется немедленно',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Comparez les frais bancaires - ils varient considérablement',
        'Demandez un service en anglais si nécessaire',
        'Vérifiez les frais de gestion mensuels',
        'Les banques Anglo-friendly: Bank Hapoalim, Discount Bank',
      ],
      [Language.US]: [
        'Compare banking fees - they vary significantly',
        'Ask for English service if needed',
        'Check monthly management fees',
        'Anglo-friendly banks: Bank Hapoalim, Discount Bank',
      ],
      [Language.RUSSIAN]: [
        'Сравните банковские комиссии - они значительно варьируются',
        'Запросите английский сервис, если это необходимо',
        'Проверьте ежемесячные комиссии за управление',
        'Англо-дружественные банки: Bank Hapoalim, Discount Bank',
      ],
    },
    website: 'https://www.bankhapoalim.com',
    phone: '*2407',
  },
  {
    id: 'bank-hapoalim',
    category: 'bank',
    bankName: 'Bank Hapoalim',
    title: {
      [Language.FRENCH]: 'Bank Hapoalim',
      [Language.US]: 'Bank Hapoalim',
      [Language.RUSSIAN]: 'Банк ХAPOALIM',
    },
    description: {
      [Language.FRENCH]:
        "La plus grande banque d'Israël, connue pour son service aux Olim.",
      [Language.US]: "Israel's largest bank, known for service to Olim.",
      [Language.RUSSIAN]:
        'Банк ХAPOALIM, крупнейший в Израиле, известен своим обслуживанием Олимов.',
    },
    details: {
      [Language.FRENCH]: [
        'Service dédié aux nouveaux immigrants',
        'Personnel anglophone disponible',
        'Application mobile en anglais',
        'Nombreuses succursales à travers le pays',
        'Programme spécial Olim avec réductions',
      ],
      [Language.US]: [
        'Dedicated service for new immigrants',
        'English-speaking staff available',
        'Mobile app in English',
        'Many branches across the country',
        'Special Olim program with discounts',
      ],
      [Language.RUSSIAN]: [
        'Специальный сервис для новых иммигрантов',
        'Полная мобильная приложение',
        'Многочисленные филиалы по всей стране',
        'Специальный программа для Олимов с скидками',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Demandez le forfait Olim pour les 2 premières années',
        'Service anglophone: *2407',
        'Application mobile très complète',
      ],
      [Language.US]: [
        'Ask for Olim package for first 2 years',
        'English service: *2407',
        'Very comprehensive mobile app',
      ],
      [Language.RUSSIAN]: [
        'Запросите пакет Олим для первых двух лет',
        'Англо-говорящий сервис: *2407',
        'Очень полная мобильная приложение',
      ],
    },
    website: 'https://www.bankhapoalim.com',
    phone: '*2407',
  },
  {
    id: 'discount-bank',
    category: 'bank',
    bankName: 'Discount Bank',
    title: {
      [Language.FRENCH]: 'Discount Bank',
      [Language.US]: 'Discount Bank',
      [Language.RUSSIAN]: 'Discount Bank',
    },
    description: {
      [Language.FRENCH]:
        'Banque majeure avec excellent service client pour les Anglophones.',
      [Language.US]:
        'Major bank with excellent customer service for English speakers.',
      [Language.RUSSIAN]:
        'Банк с большим влиянием с отличным обслуживанием англоязычных клиентов.',
    },
    details: {
      [Language.FRENCH]: [
        'Département spécial pour nouveaux immigrants',
        'Service client en anglais',
        'Frais compétitifs',
        'Banque en ligne complète',
      ],
      [Language.US]: [
        'Special department for new immigrants',
        'Customer service in English',
        'Competitive fees',
        'Comprehensive online banking',
      ],
      [Language.RUSSIAN]: [
        'Специальный отдел для новых иммигрантов',
        'Клиентский сервис на английском языке',
        'Конкурентные комиссии',
        'Полная онлайн-банкинг',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Bons forfaits pour étudiants et jeunes',
        'Service Olim très réactif',
        "Négociez les frais lors de l'ouverture",
      ],
      [Language.US]: [
        'Good packages for students and young people',
        'Very responsive Olim service',
        'Negotiate fees when opening',
      ],
      [Language.RUSSIAN]: [
        'Хорошие пакеты для студентов и молодежи',
        'Очень активный сервис для Олимов',
        'Обсуждайте комиссии при открытии',
      ],
    },
    website: 'https://www.discountbank.co.il',
    phone: '*2250',
  },
  {
    id: 'credit-cards',
    category: 'payment',
    title: {
      [Language.FRENCH]: 'Cartes de crédit vs. Débit',
      [Language.US]: 'Credit Cards vs. Debit',
      [Language.RUSSIAN]: 'Кредитные карты vs. Дебет',
    },
    description: {
      [Language.FRENCH]:
        'Comprendre le système de paiement israélien et les cartes.',
      [Language.US]: 'Understanding the Israeli payment system and cards.',
      [Language.RUSSIAN]: 'Понимание системы платежей израильского и карт.',
    },
    details: {
      [Language.FRENCH]: [
        'Carte de débit (Isracard/CAL): carte principale en Israël',
        'Paiements différés possibles même avec carte de débit',
        'Crédit généralement difficile à obtenir au début',
        'Les paiements en plusieurs fois (Tashlumim) sont très courants',
        'Apple Pay et Google Pay largement acceptés',
      ],
      [Language.US]: [
        'Debit card (Isracard/CAL): main card in Israel',
        'Deferred payments possible even with debit',
        'Credit generally hard to get initially',
        'Installment payments (Tashlumim) very common',
        'Apple Pay and Google Pay widely accepted',
      ],
      [Language.RUSSIAN]: [
        'Дебетовая карта (Isracard/CAL): главная карта в Израиле',
        'Платежи по частям (Tashlumim) очень распространены',
        'Apple Pay и Google Pay широко принимаются',
        'Кредит обычно сложно получить в начале',
        'Комиссии за кредит могут быть высокими',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Privilégiez les paiements directs pour éviter les intérêts',
        'Attention aux paiements différés automatiques',
        'Vérifiez toujours le nombre de versements proposés',
        'Les frais de crédit peuvent être élevés',
      ],
      [Language.US]: [
        'Prefer direct payments to avoid interest',
        'Watch out for automatic deferred payments',
        'Always check number of installments offered',
        'Credit fees can be high',
      ],
      [Language.RUSSIAN]: [
        'Предпочитайте прямые платежи, чтобы избежать процентов',
        'Будьте осторожны с автоматическими отложеными платежами',
        'Всегда проверяйте количество предложенных платежей',
        'Комиссии за кредит могут быть высокими',
      ],
    },
  },
  {
    id: 'digital-banking',
    category: 'digital',
    title: {
      [Language.FRENCH]: 'Banque en ligne et applications',
      [Language.US]: 'Online Banking and Apps',
      [Language.RUSSIAN]: 'Банковские услуги в интернете и приложения',
    },
    description: {
      [Language.FRENCH]: 'Services bancaires numériques disponibles en Israël.',
      [Language.US]: 'Digital banking services available in Israel.',
      [Language.RUSSIAN]: 'Банковские услуги в интернете и приложения.',
    },
    details: {
      [Language.FRENCH]: [
        'Toutes les banques ont des applications mobiles',
        'Interface en anglais disponible',
        'Virements instantanés entre banques israéliennes',
        'Bit: application de paiement P2P très populaire',
        'Dépôt de chèques via smartphone',
      ],
      [Language.US]: [
        'All banks have mobile apps',
        'English interface available',
        'Instant transfers between Israeli banks',
        'Bit: very popular P2P payment app',
        'Check deposit via smartphone',
      ],
      [Language.RUSSIAN]: [
        'Все банки имеют мобильные приложения',
        'Интерфейс на английском доступен',
        'Мгновенные переводы между банками Израиля',
        'Bit: очень популярное приложение для P2P-платежей',
        'Внесение чеков через смартфон',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        "Installez l'app Bit dès l'ouverture du compte",
        'Activez les notifications pour surveiller les transactions',
        "La plupart des opérations peuvent être faites via l'app",
        'Virements internationaux souvent plus chers',
      ],
      [Language.US]: [
        'Install Bit app as soon as you open account',
        'Enable notifications to monitor transactions',
        'Most operations can be done via app',
        'International transfers often more expensive',
      ],
      [Language.RUSSIAN]: [
        'Установите приложение Bit как только откроете счет',
        'Включите уведомления для отслеживания транзакций',
        'Большинство операций можно выполнить через приложение',
        'Международные переводы часто дороже',
      ],
    },
  },
  {
    id: 'fees',
    category: 'costs',
    title: {
      [Language.FRENCH]: 'Frais bancaires courants',
      [Language.US]: 'Common Banking Fees',
      [Language.RUSSIAN]: 'Комиссии за банковские услуги',
    },
    description: {
      [Language.FRENCH]:
        "Vue d'ensemble des frais bancaires typiques en Israël.",
      [Language.US]: 'Overview of typical banking fees in Israel.',
      [Language.RUSSIAN]: 'Комиссии за банковские услуги',
    },
    details: {
      [Language.FRENCH]: [
        'Frais de gestion: 10-30 NIS/mois',
        'Retraits DAB autres banques: 2-5 NIS',
        'Virement international: 50-100 NIS',
        'Virement local: gratuit à 5 NIS',
        'Chéquier: 20-40 NIS',
        'Commission de change: 1-3%',
      ],
      [Language.US]: [
        'Management fees: 10-30 NIS/month',
        'ATM withdrawals other banks: 2-5 NIS',
        'International transfer: 50-100 NIS',
        'Local transfer: free to 5 NIS',
        'Checkbook: 20-40 NIS',
        'Exchange commission: 1-3%',
      ],
      [Language.RUSSIAN]: [
        'Фиксированная плата: 10-30 НIS/мес',
        'Вывод средств в других банках: 2-5 НIS',
        'Перевод международный: 50-100 НIS',
        'Перевод местный: бесплатно до 5 НIS',
        'Чек-лист: 20-40 НIS',
        'Комиссия за обмен: 1-3%',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Négociez la suppression des frais pour la 1ère année',
        'Certains forfaits incluent des opérations gratuites',
        'Comparez les banques avant de choisir',
        'Les Olim peuvent obtenir des réductions',
      ],
      [Language.US]: [
        'Negotiate fee waiver for 1st year',
        'Some packages include free operations',
        'Compare banks before choosing',
        'Olim can get discounts',
      ],
      [Language.RUSSIAN]: [
        'Скачайте перед прибытием',
        'Все доступны на английском',
        'Скачайте перед прибытием',
        'Все доступны на английском',
      ],
    },
  },
];
