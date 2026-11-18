import { Language } from '../../../models/User';
import { McpTransportInfo } from './mcp-transport.type';

export const mcpTransportInfo: McpTransportInfo[] = [
  {
    id: 'rav-kav',
    category: 'public-transport',
    title: {
      [Language.FRENCH]: 'Carte Rav-Kav',
      [Language.US]: 'Rav-Kav Card',
      [Language.RUSSIAN]: 'Карта Rav-Kav',
    },
    description: {
      [Language.FRENCH]: 'Carte de transport rechargeable pour bus et trains.',
      [Language.US]: 'Rechargeable transport card for buses and trains.',
      [Language.RUSSIAN]:
        'Пополняемая карта транспорта для автобусов и поездов.',
    },
    details: {
      [Language.FRENCH]: [
        'Carte unique pour tous les transports publics',
        'Disponible dans les gares et kiosques',
        'Coût de la carte: ~5 NIS',
        'Recharge en ligne, kiosques ou gares',
        'Tarifs réduits vs billets papier',
        'Application Rav-Kav Online pour gérer la carte',
      ],
      [Language.US]: [
        'Single card for all public transport',
        'Available at stations and kiosks',
        'Card cost: ~5 NIS',
        'Reload online, kiosks or stations',
        'Reduced fares vs paper tickets',
        'Rav-Kav Online app to manage card',
      ],
      [Language.RUSSIAN]: [
        'Одна карта для всех видов общественного транспорта',
        'Доступна в станциях и киосках',
        'Стоимость карты: около 5 НIS',
        'Пополнение онлайн, в киосках или станциях',
        'Сниженные тарифы по сравнению с билетами на бумаге',
        'Приложение Rav-Kav Online для управления картой',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Achetez-la dès votre arrivée',
        'Carte anonyme ou personnalisée disponible',
        'Carte personnalisée permet le remboursement si perdue',
        'Validez à chaque montée dans le bus/train',
      ],
      [Language.US]: [
        'Buy it upon arrival',
        'Anonymous or personal card available',
        'Personal card allows refund if lost',
        'Validate each time boarding bus/train',
      ],
      [Language.RUSSIAN]: [
        'Покупайте её сразу после прибытия',
        'Анонимная или личная карта доступна',
        'Личная карта позволяет вернуть деньги, если потеряна',
        'Проверяйте каждый раз при посадке на автобус/поезд',
      ],
    },
    website: 'https://www.rail.co.il/en/ravkavonline',
  },
  {
    id: 'buses',
    category: 'public-transport',
    title: {
      [Language.FRENCH]: 'Bus (Autobus)',
      [Language.US]: 'Buses',
      [Language.RUSSIAN]: 'Автобусы',
    },
    description: {
      [Language.FRENCH]:
        'Réseau de bus principal moyen de transport en Israël.',
      [Language.US]: 'Bus network is the main transportation method in Israel.',
      [Language.RUSSIAN]:
        'Магистральный автобусный транспорт - основной способ передвижения в Израиле.',
    },
    details: {
      [Language.FRENCH]: [
        'Compagnies principales: Egged, Dan, Metropoline',
        'Ne circulent pas Shabbat (vendredi soir - samedi soir)',
        'Paiement: Rav-Kav ou espèces (exact)',
        'Applications: Moovit, Google Maps pour horaires',
        'Ticket moyen: 5-6 NIS',
        'Abonnements mensuels disponibles',
      ],
      [Language.US]: [
        'Main companies: Egged, Dan, Metropoline',
        "Don't run on Shabbat (Friday evening - Saturday evening)",
        'Payment: Rav-Kav or cash (exact change)',
        'Apps: Moovit, Google Maps for schedules',
        'Average ticket: 5-6 NIS',
        'Monthly passes available',
      ],
      [Language.RUSSIAN]: [
        'Средний билет: 5-6 НIS',
        'Месячные подписки доступны',
        'Платежи: Rav-Kav или наличные (точные)',
        'Приложения: Moovit, Google Maps для расписаний',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Téléchargez Moovit - indispensable',
        'Bus express (metronit) plus rapides',
        'Dites au chauffeur votre destination pour le bon tarif',
        'Sortie arrière sauf pour payer',
      ],
      [Language.US]: [
        'Download Moovit - essential',
        'Express buses (metronit) are faster',
        'Tell driver your destination for correct fare',
        'Exit from rear except when paying',
      ],
      [Language.RUSSIAN]: [
        'Скачайте Moovit - неотъемлемо',
        'Автобусы express (metronit) быстрее',
        'Скажите водителю вашу цель для правильной стоимости',
        'Выход сзади, кроме оплаты',
      ],
    },
  },
  {
    id: 'trains',
    category: 'public-transport',
    title: {
      [Language.FRENCH]: 'Trains (Israel Railways)',
      [Language.US]: 'Trains (Israel Railways)',
      [Language.RUSSIAN]:
        'Путепроводные железнодорожные пути (Израильская железная дорога)',
    },
    description: {
      [Language.FRENCH]:
        'Réseau ferroviaire moderne reliant les principales villes.',
      [Language.US]: 'Modern rail network connecting major cities.',
      [Language.RUSSIAN]:
        'Модернизированный железнодорожный транспорт, связывающий основные города.',
    },
    details: {
      [Language.FRENCH]: [
        'Rapide et confortable pour longues distances',
        'Relie: Tel Aviv, Jérusalem, Haifa, Beer Sheva',
        'Fonctionne 6 jours/semaine (pas Shabbat)',
        'Prix similaires aux bus longue distance',
        'Wifi gratuit dans les trains',
        'Application Israel Railways pour horaires',
      ],
      [Language.US]: [
        'Fast and comfortable for long distances',
        'Connects: Tel Aviv, Jerusalem, Haifa, Beer Sheva',
        'Runs 6 days/week (not Shabbat)',
        'Prices similar to long-distance buses',
        'Free wifi on trains',
        'Israel Railways app for schedules',
      ],
      [Language.RUSSIAN]: [
        'Быстро и комфортно для длинных расстояний',
        'Связывает: Тель-Авив, Йерусалим, Хайфа, Бир-Шева',
        'Работает 6 дней в неделю (не Шабат)',
        'Цены похожи на автобусы на дальние расстояния',
        'Бесплатный wifi на поездах',
        'Приложение Израильская железная дорога для расписаний',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Arrivez 5-10 min en avance',
        'Validation Rav-Kav aux portiques',
        'Train aéroport fonctionne 24/7 sauf Shabbat',
        'Wagons silencieux disponibles',
      ],
      [Language.US]: [
        'Arrive 5-10 min early',
        'Validate Rav-Kav at gates',
        'Airport train runs 24/7 except Shabbat',
        'Quiet cars available',
      ],
      [Language.RUSSIAN]: [
        'Прибыть 5-10 минут вперед',
        'Проверка Rav-Kav на порогах',
        'Поезд аэропорта работает 24/7, кроме Шабат',
        'Тихие вагоны доступны',
      ],
    },
    website: 'https://www.rail.co.il/en',
    phone: '*5770',
  },
  {
    id: 'taxis',
    category: 'private',
    title: {
      [Language.FRENCH]: 'Taxis et VTC',
      [Language.US]: 'Taxis and Ride-Sharing',
      [Language.RUSSIAN]: 'Такси и VTC',
    },
    description: {
      [Language.FRENCH]:
        'Services de taxi traditionnels et applications de VTC.',
      [Language.US]: 'Traditional taxis and ride-sharing apps.',
      [Language.RUSSIAN]: 'Традиционные такси и приложения для VTC.',
    },
    details: {
      [Language.FRENCH]: [
        'Taxis: tarif au compteur obligatoire',
        'Gett: app de taxi la plus populaire',
        'Uber disponible dans grandes villes',
        'Prix Gett souvent fixe et moins cher',
        'Taxis fonctionnent Shabbat (tarif majoré)',
        'Pourboire non obligatoire mais apprécié',
      ],
      [Language.US]: [
        'Taxis: meter fare mandatory',
        'Gett: most popular taxi app',
        'Uber available in major cities',
        'Gett prices often fixed and cheaper',
        'Taxis run on Shabbat (higher rates)',
        'Tip not required but appreciated',
      ],
      [Language.RUSSIAN]: [
        'Такси: тариф на счетчик обязательный',
        'Gett: самая популярная приложение для такси',
        'Uber доступно в крупных городах',
        'Цены Gett часто фиксированы и дешевле',
        'Такси работают Шабат (тариф повышен)',
        'Подсчет не требуется, но признано',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Utilisez Gett pour éviter arnaques',
        'Tarif Shabbat: +25%',
        'Tarif nuit (21h-5h30): +25%',
        'Bagages et sortie ville: suppléments',
      ],
      [Language.US]: [
        'Use Gett to avoid scams',
        'Shabbat rate: +25%',
        'Night rate (9pm-5:30am): +25%',
        'Luggage and out of city: surcharges',
      ],
      [Language.RUSSIAN]: [
        'Используйте Gett, чтобы избежать мошенничества',
        'Тариф Шабат: +25%',
        'Тариф ночи (21:00-5:30): +25%',
        'Багаж и за городом: надбавки',
      ],
    },
    website: 'https://www.gett.com/',
    phone: '12345678',
  },
  {
    id: 'scooters-bikes',
    category: 'micro-mobility',
    title: {
      [Language.FRENCH]: 'Trottinettes et vélos électriques',
      [Language.US]: 'Electric Scooters and Bikes',
      [Language.RUSSIAN]: 'Электрические тrottinettes и велосипеды',
    },
    description: {
      [Language.FRENCH]: 'Services de micro-mobilité partagée dans les villes.',
      [Language.US]: 'Shared micro-mobility services in cities.',
      [Language.RUSSIAN]: 'Службы микро-транспорта в городах.',
    },
    details: {
      [Language.FRENCH]: [
        'Compagnies: Lime, Bird, Wind (trottinettes)',
        'Tel-O-Fun: vélos partagés à Tel Aviv',
        'Paiement via application',
        'Casque non obligatoire mais recommandé',
        'Tarif: ~1 NIS déverrouillage + 0.8 NIS/min',
        'Zones de stationnement définies',
      ],
      [Language.US]: [
        'Companies: Lime, Bird, Wind (scooters)',
        'Tel-O-Fun: bike sharing in Tel Aviv',
        'Payment via app',
        'Helmet not mandatory but recommended',
        'Rate: ~1 NIS unlock + 0.8 NIS/min',
        'Defined parking zones',
      ],
      [Language.RUSSIAN]: [
        'Компании: Lime, Bird, Wind (trottinettes)',
        'Tel-O-Fun: велосипеды для аренды в Тель-Авив',
        'Оплата через приложение',
        'Каска не обязательна, но рекомендуется',
        'Тариф: ~1 NIS разблокировка + 0.8 NIS/мин',
        'Определенные зоны для парковки',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        "Vérifiez l'état avant utilisation",
        'Respectez les zones de parking',
        'Attention aux trottoirs bondés',
        'Option économique pour courtes distances',
      ],
      [Language.US]: [
        'Check condition before use',
        'Respect parking zones',
        'Watch out for crowded sidewalks',
        'Economical option for short distances',
      ],
      [Language.RUSSIAN]: [
        'Проверьте состояние перед использованием',
        'Соблюдайте зоны парковки',
        'Будьте осторожны на перекрестках',
        'Экономическая опция для коротких расстояний',
      ],
    },
  },
  {
    id: 'apps',
    category: 'digital',
    title: {
      [Language.FRENCH]: 'Applications de transport essentielles',
      [Language.US]: 'Essential Transport Apps',
      [Language.RUSSIAN]: 'Необходимые приложения для транспорта',
    },
    description: {
      [Language.FRENCH]:
        'Applications indispensables pour se déplacer en Israël.',
      [Language.US]: 'Essential apps for getting around Israel.',
      [Language.RUSSIAN]: 'Необходимые приложения для транспорта',
    },
    details: {
      [Language.FRENCH]: [
        'Moovit: planification multi-transports (★★★★★)',
        'Gett: commande de taxi',
        'Israel Railways: horaires trains',
        'Rav-Kav Online: gestion carte transport',
        'Waze: navigation GPS (très populaire)',
        'Google Maps: aussi très efficace',
      ],
      [Language.US]: [
        'Moovit: multi-transport planning (★★★★★)',
        'Gett: taxi ordering',
        'Israel Railways: train schedules',
        'Rav-Kav Online: transport card management',
        'Waze: GPS navigation (very popular)',
        'Google Maps: also very effective',
      ],
      [Language.RUSSIAN]: [
        'Moovit: планирование мультитранспорта (★★★★★)',
        'Gett: заказ такси',
        'Israel Railways: расписание поездов',
        'Rav-Kav Online: управление картой транспорта',
        'Waze: GPS навигация (очень популярно)',
        'Google Maps: также очень эффективно',
      ],
    },
    tips: {
      [Language.FRENCH]: [
        'Moovit est LA référence pour transports publics',
        'Waze créé en Israël, très précis ici',
        'Téléchargez avant de venir',
        'Toutes disponibles en anglais',
      ],
      [Language.US]: [
        'Moovit is THE reference for public transport',
        'Waze created in Israel, very accurate here',
        'Download before arriving',
        'All available in English',
      ],
      [Language.RUSSIAN]: [
        'Moovit - ЛА для транспорта общественного транспорта',
        'Waze создан в Израиле, очень точен здесь',
        'Скачайте перед прибытием',
        'Все доступны на английском',
      ],
    },
  },
];
