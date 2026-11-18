import { UserSubscription, usageByPlan } from '../models/Subscription';
import {
  userSpeaksFrench,
  userSpeaksLanguage,
} from '../models/User';
import { customerSupportPhone } from '../models/phones';
import { AppStats } from '../models/stats';
import { getPhone } from '../services/utils';

export const templates = {
  welcome: (language: any) => {
    if (userSpeaksFrench(language)) {
      return `Shalom 👋

Je suis Alia, *l'assistant personnel IA des 🇫🇷 en 🇮🇱.*

Bon, concrètement, qu'est-ce que je peux faire pour toi ?

➡️ *Note vocale en hébreu ?* Transfère-la moi et je la traduis automatiquement en 🇫🇷.

➡️ *Document, devoirs, facture d'Arnona ?* Envoie-moi une photo ou un screenshot, je traduis tout en 🇫🇷.

➡️ *Besoin d'aide sur t-o-u-s les sujets 24/24 ?* Demande-moi par exemple :

- Une liste de repas et courses pour la semaine
- Rédiger une lettre en hébreu pour une réduction d'Arnona
- Interpréter une analyse sanguine (envoie moi un screenshot)
- Des idées de sorties pour les enfants
- Un plan diététique personnalisé

*Bref, demande ce que tu veux en voice note ou par écrit !*

Et d'ailleurs, je sais faire plein d'autres choses, regarde la vidéo:

https://www.youtube.com/shorts/pHW6WRtDt98


✅ Toutes les données sont cryptées par WhatsApp et en aucun cas, Alia n'y a accès.

_P.S. Si jamais je dis n'importe quoi, envoie moi:  */reset*  et tout ira mieux._

**IA: Intelligence Artificielle**`;
    } else if (userSpeaksLanguage(language, 'ru')) {
      return `Шалом 👋

Я Алия, *личный ИИ-ассистент для русскоязычных в Израиле.*

Итак, что конкретно я могу для тебя сделать?

➡️ *Голосовое сообщение на иврите?* Перешли его мне, и я автоматически переведу его на русский.

➡️ *Документ, домашнее задание, счет от Арноны?* Пришли мне фото или скриншот, и я все переведу на русский.

➡️ *Нужна помощь по любым вопросам 24/24?* Спроси меня, например:

- Список блюд и покупок на неделю
- Написать письмо на иврите для снижения Арноны
- Интерпретировать анализ крови (пришли мне скриншот)
- Идеи для досуга с детьми
- Персонализированный план диеты

*В общем, спрашивай, что хочешь, в голосовом сообщении или письменно!*

Кстати, я умею делать много других вещей, посмотри видео:

https://www.youtube.com/shorts/pHW6WRtDt98

✅ Данные шифруются через WhatsApp, и Алия не имеет к ним доступа.

_P.S. Если я вдруг скажу что-то не то, отправь мне:  */reset*  и все будет в порядке._`;
    } else if (userSpeaksLanguage(language, 'us')) {
      return `Shalom 👋

I am Alia, *the AI personal assistant for english speakers in Israel.*
So, what exactly can I do for you?

➡️ *Voice note in Hebrew?* Send it to me, and I will automatically translate it into english.
➡️ *Document, homework, Arnona bill?* Send me a photo or screenshot, and I'll translate everything into english.
➡️ *Need help on a-n-y topic 24/7?* Ask me, for example:

- A list of meals and groceries for the week
- Writing a letter in Hebrew for an Arnona reduction
- Interpreting a blood test (send me a screenshot)
- Ideas for outings with children
- A personalized dietary plan

*In short, ask whatever you want via voice note or in writing!*
By the way, I can do many other things. Check out the video:

https://www.youtube.com/shorts/pHW6WRtDt98

✅ All data is encrypted through WhatsApp, and Alia has no access to it.

_P.S. If I ever say something incorrect, send me: */reset* and everything will be better._


If you need further translations or assistance, feel free to ask!
            `;
    }
  },
  postPurchase: (invoice: string, language: any) => {
    if (userSpeaksFrench(language)) {
      return `Votre forfait est à présent illimité, voici votre facture : ${invoice}`;
    } else if (userSpeaksLanguage(language, 'ru')) {
      return `Ваш тариф теперь безлимитный, вот ваш счёт: ${invoice}`;
    } else {
      return `Your plan is now unlimited, here is your invoice: ${invoice}`;
    }
  },
  stats: (stats: AppStats & any) => {
    return `
Users: ${stats.users},
Paying Users: ${stats['paid-customers']},
Texts: ${stats.text},
Images: ${stats.image},
Voice: ${stats.voice},
Resets: ${stats.reset}
        `;
  },
  noMoreCredit: (language = 'fr') => {
    if (userSpeaksFrench(language)) {
      return `🇮🇱🇫🇷Shalom !
                        
Votre période d'essai est terminée. Mais pas de panique 😎
                                                
*Pour la traduction de notes vocales et d'images et me parler en notes vocales, passez au forfait payant.*
                               

*Forfait illimité: 29.99₪/mois :*
${usageByPlan[UserSubscription.unlimited].paymentLink}
*Forfait illimité à l'année: 299.99₪/an :*
${usageByPlan[UserSubscription.yearly].paymentLink}

Pour plus de détails, n'hésitez pas à nous contacter: 📲
${getPhone(customerSupportPhone)}
`;
    } else if (userSpeaksLanguage(language as any, 'ru')) {
      return `
🇮🇱shalom !

Ваш пробный период завершен. Но не волнуйтесь 😎


Для перевода голосовых заметок и изображений, а также общения голосовыми заметками перейдите на платный тариф.


Безлимитный тариф: 29.99₪/месяц
${usageByPlan[UserSubscription.unlimited].paymentLink}

Безлимитный тариф: 299₪/год
${usageByPlan[UserSubscription.yearly].paymentLink}

Чтобы запросить дополнительную пробную неделю, не стесняйтесь обращаться к нам: 📲  
${getPhone(customerSupportPhone)}
*
            `;
    } else if (userSpeaksLanguage(language as any, 'us')) {
      return `
Shalom 🇮🇱🇺🇸!,
Your trial is over, but don't worry 😎.
To translate voice notes and images, and to chat with me in voice notes, switch to a paid plan.
Unlimited plan: 29.99₪/month:
https://buy.stripe.com/3cs5lI1Jn8Jo40g28r
Unlimited plan: 299.99₪/year:
https://buy.stripe.com/6oE8xUfAd3p40O4cN6


For more details, feel free to contact us: 📲 ${getPhone(customerSupportPhone)}

`;
    }
  },
};


export function getRelanceMessage(language: string) {
  if (language === 'fr') {
    return `Ça fait 24 heures que t’as rien envoyé…
T’es devenue bilingue d’un coup ou t’as juste 127 vocaux de la ganenet qui pourrissent dans ton WhatsApp ?
Allez, balance-m’en un, je te juge pas. 😉        
        `;
  } else if (language === 'ru') {
    return `Прошло уже 24 часа, а ты ничего не прислал(а)…
Ты вдруг стала(стал) двуязычной(ым) или у тебя просто 127 голосовых от ганенет, которые тухнут в WhatsApp?
Давай, скидывай хоть один, я тебя не осуждаю. 😉
        `;
  } else if (language === 'us') {
    return `It’s been 24 hours and you haven’t sent anything…
Did you suddenly become bilingual, or do you just have 127 voice messages from the ganenet rotting in your WhatsApp?
Come on, send me one, I won’t judge you. 😉
        `;
  }
}


