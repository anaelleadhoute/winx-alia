import { Language } from '../../../models/User';
import { McpHealthcareInfo } from './mcp-healthcare.type';

export const mcpHealthcareInfo: McpHealthcareInfo[] = [
  {
    id: 'system-overview',
    category: 'system',
    title: {
      [Language.FRENCH]: 'Système de santé israélien',
      [Language.US]: 'Israeli Healthcare System',
      [Language.RUSSIAN]: 'Израильская система здравоохранения',
    },
    description: {
      [Language.FRENCH]:
        "Vue d'ensemble du système de santé universel en Israël.",
      [Language.US]: "Overview of Israel's universal healthcare system.",
      [Language.RUSSIAN]: 'Обзор системы здравоохранения в Израиле.',
    },
    details: {
      [Language.FRENCH]: [
        'Système de santé universel (Bituach Briut Cali)',
        'Couverture obligatoire pour tous les résidents',
        '4 caisses maladie (Kupot Cholim) au choix',
        'Panier de soins de base identique pour toutes',
        'Possibilité de changer de caisse 2 fois par an',
        'Assurance complémentaire fortement recommandée',
      ],
      [Language.US]: [
        'Universal healthcare system (Bituach Briut Cali)',
        'Mandatory coverage for all residents',
        '4 health funds (Kupot Cholim) to choose from',
        'Identical basic benefits basket for all',
        'Can change health fund twice a year',
        'Supplemental insurance highly recommended',
      ],
      [Language.RUSSIAN]: [
        '4 медицинских фонда (Купот Холим) для выбора',
        'Идентичный корзину базовых услуг для всех',
        'Можно изменить медицинский фонд дважды в год',
        'Дополнительное страхование настоятельно рекомендуется',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'La couverture de base est excellente',
        "L'assurance complémentaire couvre: médicaments, spécialistes, dentaire",
        'Prix complémentaire: ~100-300 NIS/mois',
        'Inscrivez-vous immédiatement après réception Teudat Zehut',
      ],
      [Language.US]: [
        'Basic coverage is excellent',
        'Supplemental covers: medications, specialists, dental',
        'Supplemental price: ~100-300 NIS/month',
        'Register immediately after receiving Teudat Zehut',
      ],
      [Language.RUSSIAN]: [
        'Основная страховка отличная',
        'Дополнительное страхование покрывает: лекарства, специалисты, стоматология',
        'Цена дополнительного страхования: ~100-300 шекелей/месяц',
        'Зарегистрируйтесь немедленно после получения Теудат Зеут',
      ],
    },
  },
  {
    id: 'clalit',
    category: 'health-fund',
    healthFund: 'Clalit',
    title: {
      [Language.FRENCH]: 'Clalit (כללית)',
      [Language.US]: 'Clalit (כללית)',
      [Language.RUSSIAN]: 'Клалит (כללית)',
    },
    description: {
      [Language.FRENCH]:
        "La plus grande caisse maladie d'Israël avec le réseau le plus étendu.",
      [Language.US]:
        "Israel's largest health fund with the most extensive network.",
      [Language.RUSSIAN]:
        'Самая большая медицинская страховка Израиля с самым расширенным сетью.',
    },
    details: {
      [Language.FRENCH]: [
        'Plus de 50% des Israéliens sont membres',
        'Réseau le plus large de cliniques et hôpitaux',
        'Possède ses propres hôpitaux',
        'Service en anglais disponible dans la plupart des cliniques',
        'Application mobile complète',
        'Bon pour les familles avec enfants',
      ],
      [Language.US]: [
        'Over 50% of Israelis are members',
        'Widest network of clinics and hospitals',
        'Owns its own hospitals',
        'English service available in most clinics',
        'Comprehensive mobile app',
        'Good for families with children',
      ],
      [Language.RUSSIAN]: [
        'Более 50% израильтян являются членами',
        'Самый большой сеть клиник и больниц',
        'Собственное больницы',
        'Английский язык доступен в большинстве клиник',
        'Полная мобильная приложение',
        'Хорошо для семей с детьми',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Meilleur choix pour couverture nationale',
        "Temps d'attente parfois longs",
        'Assurance complémentaire "Clalit Mushlam" recommandée',
        'Trouver médecin anglophone: demandez "rofe medaber anglit"',
      ],
      [Language.US]: [
        'Best choice for nationwide coverage',
        'Wait times can be long',
        'Supplemental "Clalit Mushlam" recommended',
        'Find English-speaking doctor: ask for "rofe medaber anglit"',
      ],
      [Language.RUSSIAN]: [
        'Лучший выбор для национальной покрытия',
        'Время ожидания иногда длится долго',
        'Дополнительное страхование "Клалит Мушлам" рекомендуется',
        'Найти английского врача: попросите "rofe medaber anglit"',
      ],
    },
    website: 'https://www.clalit.co.il',
    phone: '*2700',
  },
  {
    id: 'maccabi',
    category: 'health-fund',
    healthFund: 'Maccabi',
    title: {
      [Language.FRENCH]: 'Maccabi (מכבי)',
      [Language.US]: 'Maccabi (מכבי)',
      [Language.RUSSIAN]: 'Маккаби (מכבי)',
    },
    description: {
      [Language.FRENCH]:
        'Deuxième plus grande caisse, réputée pour service client et technologie.',
      [Language.US]:
        'Second largest fund, known for customer service and technology.',
      [Language.RUSSIAN]:
        'Вторая по размеру страховка, известна за обслуживание клиентов и технология.',
    },
    details: {
      [Language.FRENCH]: [
        'Environ 25% des Israéliens',
        'Excellente application mobile et services digitaux',
        'Service client réputé',
        'Bon réseau de cliniques dans les grandes villes',
        'Populaire auprès des Anglophones',
        'Télémédecine développée',
      ],
      [Language.US]: [
        'About 25% of Israelis',
        'Excellent mobile app and digital services',
        'Reputed customer service',
        'Good clinic network in major cities',
        'Popular with English speakers',
        'Well-developed telemedicine',
      ],
      [Language.RUSSIAN]: [
        'Более 25% израильтян являются членами',
        'Отличная мобильная приложение и цифровые услуги',
        'Покрытие клиентов',
        'Хорошо развитая сеть клиник в крупных городах',
        'Популярно среди англоязычных',
        'Развитая телемедицина',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Bon équilibre service/prix',
        'Application très intuitive',
        'Assurance complémentaire "Maccabi Sheli" populaire',
        'Service anglophone: *3555',
      ],
      [Language.US]: [
        'Good service/price balance',
        'Very intuitive app',
        'Supplemental "Maccabi Sheli" popular',
        'English service: *3555',
      ],
      [Language.RUSSIAN]: [
        'Хорошее соотношение обслуживание/стоимость',
        'Очень интуитивный приложение',
        'Дополнительное страхование "Маккаби Шели" популярен',
        'Английский язык: *3555',
      ],
    },
    website: 'https://www.maccabi4u.co.il',
    phone: '*3555',
  },
  {
    id: 'meuhedet',
    category: 'health-fund',
    healthFund: 'Meuhedet',
    title: {
      [Language.FRENCH]: 'Meuhedet (מאוחדת)',
      [Language.US]: 'Meuhedet (מאוחדת)',
      [Language.RUSSIAN]: 'Меухедет (מאוחדת)',
    },
    description: {
      [Language.FRENCH]:
        'Caisse de taille moyenne, connue pour service personnalisé.',
      [Language.US]: 'Mid-sized fund known for personalized service.',
      [Language.RUSSIAN]:
        'Средняя по размеру страховка, известна за обслуживание клиентов.',
    },
    details: {
      [Language.FRENCH]: [
        'Environ 15% des Israéliens',
        'Service plus personnalisé',
        'Bons délais de rendez-vous',
        'Forte présence dans le centre du pays',
        'Populaire dans les communautés religieuses',
      ],
      [Language.US]: [
        'About 15% of Israelis',
        'More personalized service',
        'Good appointment availability',
        'Strong presence in central Israel',
        'Popular in religious communities',
      ],
      [Language.RUSSIAN]: [
        'Более 15% израильтян являются членами',
        'Более индивидуальный сервис',
        'Хорошие сроки для встреч',
        'Сильная присутствие в центре страны',
        'Популярно среди религиозных сообществ',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Bon choix pour service attentif',
        'Moins de cliniques que Clalit/Maccabi',
        'Assurance complémentaire "Meuhedet Adif" disponible',
      ],
      [Language.US]: [
        'Good choice for attentive service',
        'Fewer clinics than Clalit/Maccabi',
        'Supplemental "Meuhedet Adif" available',
      ],
      [Language.RUSSIAN]: [
        'Хорßоший выбор для внимательного сервиса',
        'Меньше клиник, чем Clalit/Maccabi',
        'Дополнительное страхование "Меухедет Адиф" доступно',
      ],
    },
    website: 'https://www.meuhedet.co.il',
    phone: '*3833',
  },
  {
    id: 'leumit',
    category: 'health-fund',
    healthFund: 'Leumit',
    title: {
      [Language.FRENCH]: 'Leumit (לאומית)',
      [Language.US]: 'Leumit (לאומית)',
      [Language.RUSSIAN]: 'Леумит (לאומית)',
    },
    description: {
      [Language.FRENCH]:
        'La plus petite caisse, innovante avec services spécialisés.',
      [Language.US]: 'Smallest fund, innovative with specialized services.',
      [Language.RUSSIAN]:
        'Самая маленькая страховка, инновативная с специализированными услугами.',
    },
    details: {
      [Language.FRENCH]: [
        'Environ 8% des Israéliens',
        'Services innovants et spécialisés',
        'Réseau de cliniques plus petit',
        'Souvent moins cher en complémentaire',
        'Bonne pour les jeunes en bonne santé',
      ],
      [Language.US]: [
        'About 8% of Israelis',
        'Innovative and specialized services',
        'Smaller clinic network',
        'Often cheaper supplemental',
        'Good for young healthy people',
      ],
      [Language.RUSSIAN]: [
        'Около 8% израильтян являются членами',
        'Инновативные и специализированные услуги',
        'Меньшее сети клиник',
        'Часто дешевле в дополнительном страховании',
        'Хорошо для молодых здоровых людей',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Vérifiez la proximité des cliniques',
        'Bon rapport qualité-prix en complémentaire',
        'Innovations en télémédecine',
      ],
      [Language.US]: [
        'Check clinic proximity',
        'Good value in supplemental',
        'Innovations in telemedicine',
      ],
      [Language.RUSSIAN]: [
        'Проверьте близость клиник',
        'Хорошее соотношение качество-стоимость в дополнительном страховании',
        'Инновации в телемедицине',
      ],
    },
    website: 'https://www.leumit.co.il',
    phone: '*5400',
  },
  {
    id: 'registration',
    category: 'process',
    title: {
      [Language.FRENCH]: "Comment s'inscrire",
      [Language.US]: 'How to Register',
      [Language.RUSSIAN]: 'Как зарегистрироваться',
    },
    description: {
      [Language.FRENCH]: "Processus d'inscription à une caisse maladie.",
      [Language.US]: 'Process to register with a health fund.',
      [Language.RUSSIAN]: 'Процесс регистрации в медицинской страховке.',
    },
    details: {
      [Language.FRENCH]: [
        'Nécessite une Teudat Zehut valide',
        'Peut être fait en ligne, par téléphone ou en personne',
        'Effet immédiat une fois inscrit',
        'Gratuit la première année pour les Olim',
        'Après 1 an, paiement basé sur le revenu',
        'Changement possible tous les 6 mois',
      ],
      [Language.US]: [
        'Requires valid Teudat Zehut',
        'Can be done online, by phone, or in person',
        'Takes effect immediately once registered',
        'Free first year for Olim',
        'After 1 year, payment based on income',
        'Can change every 6 months',
      ],
      [Language.RUSSIAN]: [
        'Требует действительного Teudat Zehut',
        'Можно сделать онлайн, по телефону или лично',
        'Вступает в силу сразу после регистрации',
        'Бесплатно в течение первого года для Олим',
        'После 1 года, оплата основана на доходе',
        'Можно изменить каждые 6 месяцев',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Comparez les cliniques près de chez vous',
        'Demandez la liste des médecins anglophones',
        "Souscrivez à l'assurance complémentaire dès l'inscription",
        "Pas de période d'attente pour la plupart des soins",
      ],
      [Language.US]: [
        'Compare clinics near your home',
        'Ask for list of English-speaking doctors',
        'Subscribe to supplemental insurance at registration',
        'No waiting period for most care',
      ],
      [Language.RUSSIAN]: [
        'Сравните клиники рядом с домом',
        'Запросите список английских врачей',
        'Подпишитесь на дополнительное страхование при регистрации',
        'Нет периода ожидания для большинства лечения',
      ],
    },
  },
  {
    id: 'finding-doctors',
    category: 'usage',
    title: {
      [Language.FRENCH]: 'Trouver des médecins anglophones',
      [Language.US]: 'Finding English-Speaking Doctors',
      [Language.RUSSIAN]: 'Найти английских врачей в медицинской страховке.',
    },
    description: {
      [Language.FRENCH]:
        'Comment trouver des professionnels de santé parlant anglais.',
      [Language.US]: 'How to find English-speaking healthcare professionals.',
      [Language.RUSSIAN]:
        'Как найти английских врачей в медицинской страховке.',
    },
    details: {
      [Language.FRENCH]: [
        'Toutes les caisses ont des listes de médecins anglophones',
        'Demandez au service client: "rofe medaber anglit"',
        'Applications mobiles permettent de filtrer par langue',
        'Grandes villes: plus de médecins anglophones',
        "Spécialistes souvent plus à l'aise en anglais",
      ],
      [Language.US]: [
        'All health funds have lists of English-speaking doctors',
        'Ask customer service: "rofe medaber anglit"',
        'Mobile apps allow filtering by language',
        'Major cities: more English-speaking doctors',
        'Specialists often more comfortable in English',
      ],
      [Language.RUSSIAN]: [
        'Все страховки имеют список английских врачей',
        'Запросите у службы поддержки: "rofe medaber anglit"',
        'Мобильные приложения позволяют фильтровать по языку',
        'Крупные города: больше английских врачей',
        'Специалисты часто более комфортно говорят английский язык',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        "Réservez à l'avance pour médecins anglophones populaires",
        'Amenez un ami hébréophone si besoin',
        'Google Translate utile pour ordonnances',
        'Pharmaciens souvent anglophones dans grandes villes',
      ],
      [Language.US]: [
        'Book in advance for popular English-speaking doctors',
        'Bring Hebrew-speaking friend if needed',
        'Google Translate useful for prescriptions',
        'Pharmacists often speak English in major cities',
      ],
      [Language.RUSSIAN]: [
        'Зарезервируйте вперед за популярными английским врачами',
        'Пригласите с собой еврейского друга, если нужно',
        'Google Translate полезен для рецептов',
        'Фармацевты часто говорят английский язык в крупных городах',
      ],
    },
  },
];
