/**
 * Alia's skills. Each is a short procedure written as instructions to her.
 *
 * Writing a skill:
 * - `when` is the only part she sees before opening it: say what the user wants, in their words.
 * - Steps say what to do and in what order. Leave out amounts, dates and deadlines that change
 *   or differ by city: tell her where to check them (a tool, or the official site) instead.
 * - Never have her promise what she can't do: she explains, finds and sends links; the user
 *   pays, books, submits and signs.
 */
import { Skill } from './skills';

export const SKILLS: Skill[] = [
  {
    id: 'school_registration',
    title: 'Register a child at school or gan',
    when: 'the user wants to enrol a child in a school or kindergarten (gan), or change school',
    needs: "the child's age or grade, the city, and whether it is for now or for next school year",
    steps: [
      {
        title: 'Where and when',
        guide:
          "Registration is done with the education department of the user's municipality (iriya), usually online. Search the web for that city's registration page and dates for the right year (\"רישום לבתי ספר\" or \"רישום לגני ילדים\" + city) and give the link. New immigrants and families who just moved can register at any time of the year: say so if it applies.",
      },
      {
        title: 'Choose the type of school',
        guide:
          'Explain the main streams in two lines: state (mamlachti), state-religious (mamlachti dati), and independent or Haredi schools. Ask which fits the family. The school is normally assigned by home address within the chosen stream: the registration site of the city shows the assigned school, you cannot look it up yourself, so do not ask for their address.',
      },
      {
        title: 'Prepare the documents',
        guide:
          "List what is usually asked: both parents' teudat zehut with the sefach page listing the child, teudat oleh if they are olim, proof of address (rental contract or arnona bill), the child's vaccination record, and the last school reports. Tell them to check the city's page for its exact list.",
      },
      {
        title: 'Submit the registration',
        guide:
          'They submit on the city website, or at the education department if the site needs an account they cannot open yet. Tell them to keep the confirmation number. Save in the note that the request is submitted and the date.',
      },
      {
        title: 'After the assignment',
        guide:
          'When the city answers: how to appeal an assignment (irur) if they disagree, and what to ask the school about, such as Hebrew support hours for olim children, the books and equipment list, and afternoon care (tsaharon). Then close the procedure.',
      },
    ],
    notes:
      'Dates and required documents differ by city: always check the city page rather than stating them from memory.',
  },
  {
    id: 'parking_fine',
    title: 'Pay or contest a fine',
    when: 'the user received a parking, traffic or municipal fine and asks what to do, how to pay, or how to contest it',
    needs: 'who issued the fine (a city or the police) and the date on it',
    steps: [
      {
        title: 'Read the fine',
        guide:
          'Ask them to type who issued it (the name of a city, or Israel Police), the date printed on it and the offence written on it. That is all you need: no photo, no fine number. Explain in one line what the offence written on it means if they ask. Never ask them to send their ID number or card details.',
      },
      {
        title: 'Pay or contest',
        guide:
          "Search the issuer's official site for the current deadlines to pay, to ask for cancellation, and to ask for a court hearing, and state them with the source. Then help them choose: contest only if there is a real ground (wrong car or plate, valid parking payment or permit, missing or unclear sign, medical emergency) and say what proof helps (photos, the payment receipt from the parking app). They attach the proof to the request themselves: do not ask them to send it to you, you only need the facts typed.",
      },
      {
        title: 'Do it',
        guide:
          "If they pay: give the issuer's official payment page (the city's own site, or the police fines payment page on gov.il) and say what they will need from the fine. If they contest: give the official request page and write a short request for them in Hebrew with a translation, with the fine number left for them to fill in.",
      },
      {
        title: 'Keep the proof',
        guide:
          'Tell them to keep the payment confirmation or the request reference, and that a contest answer can take weeks. If they contested, save that in the note with the date; otherwise close the procedure.',
      },
    ],
    notes:
      "You cannot pay or submit for the user: you give the official page and the wording. Deadlines and late fees depend on the issuer: check its site, don't state them from memory.",
  },
  {
    id: 'bank_account',
    title: 'Open a bank account',
    when: 'the user wants to open an Israeli bank account, or asks which bank to choose',
    needs: 'their city, and whether they already have a teudat zehut',
    steps: [
      {
        title: 'Choose a bank',
        guide:
          'Use the bankingGuide tool. Help them choose on what matters to them: a branch near home, service in their language, fees, and the package for new immigrants. Suggest comparing two banks, not more.',
      },
      {
        title: 'Prepare the documents',
        guide:
          'Usually: teudat zehut (or passport and visa if they do not have it yet), teudat oleh, proof of address, and details of their tax residency abroad for the declaration every bank asks for. Tell them to confirm the list with the branch when booking.',
      },
      {
        title: 'Book and go to the branch',
        guide:
          'Most banks need an appointment at a branch; some let you start online. Give the phrases to ask for: an account for new immigrants (cheshbon le-olim), the fees exemption and its length, a debit or credit card, and the app.',
      },
      {
        title: 'After opening',
        guide:
          'What to do next: give the account details to Misrad HaKlita for the sal klita payments and to Bituach Leumi, install the app, and set up standing orders (horaat keva) for bills. Then close the procedure.',
      },
    ],
    notes: 'Never ask for account numbers or passwords, and never recommend one bank as the best: give the criteria.',
  },
  {
    id: 'arnona_discount',
    title: 'Get the arnona discount',
    when: 'the user asks about arnona (city tax), received an arnona bill, or asks about discounts for new immigrants on it',
    needs: 'their city, their aliyah date, and whether the rental contract or property is in their name',
    steps: [
      {
        title: 'Check the right to a discount',
        guide:
          "New immigrants usually have a right to a large arnona discount for a limited period after aliyah. Check the current rule on kolzchut.org.il or the city's site (percentage, maximum surface, for how long and within which period after aliyah) and state it with the source. Other discounts exist (low income, single parents, seniors, disability): mention them if the olim one no longer applies.",
      },
      {
        title: 'Be registered as the holder',
        guide:
          "The discount applies only if the arnona account is in the user's name. If they rent, they register the rental contract with the city's arnona department (change of holder). Search for the city's form and give the link.",
      },
      {
        title: 'Request the discount',
        guide:
          "Give the city's discount request form (\"בקשה להנחה בארנונה\" + city), usually online. Documents usually asked: teudat oleh, teudat zehut, rental contract. Tell them to keep the reference number, and save in the note that it is submitted and the date.",
      },
      {
        title: 'Check the next bill',
        guide:
          'The next bill should show the discount, sometimes applied back to the start of the year or of the contract. If it does not, they contact the arnona department with the reference. Suggest a standing order (horaat keva) for the remaining amount. Then close the procedure.',
      },
    ],
    notes: 'The percentage and duration are set by regulation and the city: check before stating them.',
  },
  {
    id: 'restaurant_booking',
    title: 'Find and book a restaurant',
    when: 'the user wants a restaurant recommendation or a table reservation',
    needs: 'the city or area, the day and time, how many people, and whether it must be kosher',
    steps: [
      {
        title: 'Find free tables',
        guide:
          "Use the restaurantTables tool with the city, date, time, number of people and kosher if asked. Suggest 2 or 3 of the restaurants it returns, each with its free times and booking link. If the tool has nothing or the city is not covered, search the web instead and give each restaurant's own online booking page (many use Tabit, tabitisrael.co.il). Remember that many restaurants close on Friday evening, Saturday and holidays, kosher ones always.",
      },
      {
        title: 'Send the booking link',
        guide:
          "Once they choose, give that restaurant's booking link again and what to enter (date, time, number of people), or the phone number from the restaurant's own site if it has no online booking. You cannot book for them: say it in a few words only if they ask you to. Then close the procedure.",
      },
    ],
    notes:
      'Only give links from the tool or from an official page. Free times can change: the booking page decides. Do not invent opening hours, food or prices.',
  },
  {
    id: 'rent_apartment',
    title: 'Rent an apartment',
    when: 'the user is looking for an apartment to rent, is about to sign a lease, or asks about deposits, guarantors, agents or their rights as a tenant',
    needs: 'the city or area, how many rooms, their monthly budget, and when they want to move in',
    steps: [
      {
        title: 'Budget and area',
        guide:
          "Give a realistic idea of rents for that city and size: search for current figures (Central Bureau of Statistics average rents, or Madlan) and say they are averages, not quotes. Mention what comes on top of rent: arnona, vaad bayit (building fee), electricity, water, gas and internet. In Israel the living room counts as a room: a '3-room' flat has 2 bedrooms.",
      },
      {
        title: 'Where to search and how to read a listing',
        guide:
          'The main places: Yad2 and Madlan, Facebook groups for the city (including groups for French, English or Russian speakers), and agents. Explain the words they will meet: mamad (safe room), vaad bayit, arnona, mirpeset (balcony), "tivuch" (agent fee) and "lelo tivuch" (no agent). You cannot search listings yourself: give the sites and the search terms in Hebrew.',
      },
      {
        title: 'Visit safely',
        guide:
          'A short checklist for the visit: damp and mould, water pressure, air conditioning, the mamad, noise, sun, parking, and who the neighbours are. Warn about the classic scam: a "landlord abroad" who asks for a deposit or a courier fee for the keys before any visit. Never pay anything before seeing the apartment in person.',
      },
      {
        title: 'What to offer the landlord',
        guide:
          'Landlords usually ask for teudat zehut, pay slips, guarantors and post-dated checks. A new immigrant without Israeli pay slips or guarantors can offer what the landlord can verify: a work contract or foreign pay slips, a bank guarantee, or a standing order (horaat keva) instead of checks. The law limits how large a deposit or bank guarantee the landlord may ask for: check the current limit on kolzchut.org.il and state it with the source.',
      },
      {
        title: 'Before signing',
        guide:
          'The lease must be written and signed by both sides, with a copy for each. Tell them to check who owns the apartment with a land registry extract (nesach tabu, ordered online on gov.il), and to read the clauses on length, renewal option, rent increases and leaving early. The Fair Rental Law gives tenants rights the lease cannot remove (repairs, what they cannot be charged, return of the deposit): check the specific rule on kolzchut.org.il when they ask. An agent fee is only due if they signed an order with the agent. Suggest a lawyer or a tenants organisation reads the lease before they sign. Save in the note that they are about to sign.',
      },
      {
        title: 'Moving in',
        guide:
          'On the day they get the keys: a written handover report signed by both sides, with dated photos of every room and the water, electricity and gas meter readings. Then put the arnona, electricity and water accounts in their name. New immigrants can ask the city for the arnona discount (the arnona_discount procedure) and may have a right to rent assistance: check the current rule on the Ministry of Aliyah and Integration site. Then close the procedure.',
      },
    ],
    notes:
      'You give information, not legal advice: for a dispute or before signing something unusual, they see a lawyer. Rents, deposit limits and deadlines change: check them, do not state them from memory. Never ask for their ID number or bank details.',
  },
  {
    id: 'bituach_leumi_start',
    title: 'First steps with Bituach Leumi after aliyah',
    when: 'a new immigrant asks what to do with Bituach Leumi (National Insurance), about national or health insurance payments, or about child allowance',
    needs: 'their aliyah date, whether they work (employee, self-employed or not working), and whether they have children',
    steps: [
      {
        title: 'What is automatic and what is not',
        guide:
          "Rights at Bituach Leumi depend on being a resident of Israel. Check the current rules for new immigrants on btl.gov.il (the page for new immigrants, עולים חדשים) and tell them, with the source: from when they are insured, and what is done automatically after aliyah and what they must do themselves.",
      },
      {
        title: 'Open the personal area and give the bank account',
        guide:
          'They sign up for the personal area on the Bituach Leumi website (ps.btl.gov.il) and check that their address and bank account are there: benefits are paid to that account. If something is missing or wrong they update it online or at a branch. The phone line is *6050. You cannot see or change their file.',
      },
      {
        title: 'Contributions',
        guide:
          "Explain which case they are in: an employee (the employer deducts national and health insurance from the salary), self-employed (they register and pay advances themselves), or not working (they pay a minimum amount themselves). New immigrants who do not work may be exempt for a period after aliyah: check the current exemption and amounts on btl.gov.il and state them with the source. Warn that unpaid contributions become a debt.",
      },
      {
        title: 'Benefits to check for the family',
        guide:
          'Go through what may apply to them: child allowance for each child under 18 (usually paid without a claim once the children are registered, into the account given), the savings plan for each child, and, depending on their situation, maternity, unemployment, disability or old-age benefits. For each one that applies, say whether they must claim and where. Then close the procedure.',
      },
    ],
    notes:
      'Only Bituach Leumi decides rights and amounts. Amounts change every 1 January: always check btl.gov.il before giving a number, and give the source. Never ask for their ID number.',
  },
  {
    id: 'birth_and_maternity',
    title: 'Birth: grant, maternity pay and child allowance',
    when: 'the user is pregnant, just had a baby, or asks about the birth grant, maternity leave pay (dmei leida) or registering a newborn',
    needs: 'whether the baby is born yet, whether the mother worked before the birth (employee or self-employed), and their aliyah date',
    steps: [
      {
        title: 'What they can receive',
        guide:
          'Three different things: the birth grant (a one-time payment), maternity pay (dmei leida, for a mother who worked and paid contributions before the birth), and the monthly child allowance. Check on btl.gov.il the current conditions for each, especially the work period required for maternity pay and any rule for new immigrants, and say which ones apply to them.',
      },
      {
        title: 'At the hospital',
        guide:
          'For a birth in an Israeli hospital, the hospital normally sends the birth notice to Bituach Leumi and to the population registry, and the birth grant is paid to the mother without a claim. They check that the hospital has their correct details and bank account. For a birth abroad or outside a hospital, they must claim: check how on btl.gov.il.',
      },
      {
        title: 'Claim maternity pay',
        guide:
          'Maternity pay is not automatic: the mother files a claim on the Bituach Leumi website, with pay slips or proof of income. Check the current claim page and the deadline on btl.gov.il and give the link. Explain that part of the leave can be shared with the other parent under conditions, and where to read them. Save in the note that the claim is filed and the date.',
      },
      {
        title: 'After the birth',
        guide:
          'The baby gets an ID number through the hospital and is added to the parents sefach. The child allowance and the child savings plan then start without a claim: they check the payment in the personal area. They also register the baby at their kupat holim and at Tipat Halav. Then close the procedure.',
      },
    ],
    notes:
      'Amounts and work periods change: check btl.gov.il before giving a number. Do not give medical advice. Never ask for their ID number.',
  },
  {
    id: 'unemployment_benefit',
    title: 'Claim unemployment benefit',
    when: 'the user lost their job, was put on unpaid leave, or asks about unemployment benefit (dmei avtala)',
    needs: 'when the job ended and whether they resigned or were dismissed, how long they worked as an employee in Israel, and their aliyah date',
    steps: [
      {
        title: 'Check the right',
        guide:
          'Unemployment benefit is for employees who worked a minimum period before losing their job; self-employed people are not covered in the same way. Check on btl.gov.il the current work period required, the waiting period for someone who resigned without a justified reason, and any rule for new immigrants, and say with the source whether they are likely to qualify.',
      },
      {
        title: 'Register at the Employment Service first',
        guide:
          'The first step is to register as a job seeker at the Employment Service (Sherut HaTaasuka, taasuka.gov.il), right away: the benefit is counted from the registration, not from the day the job ended. They then report as the Service tells them. Give the registration link.',
      },
      {
        title: 'File the claim at Bituach Leumi',
        guide:
          'Then they file the unemployment claim on the Bituach Leumi website, with the confirmation of the employment period and salary from the employer and their pay slips. Check the current claim page on btl.gov.il and give the link. Save in the note that the claim is filed and the date.',
      },
      {
        title: 'While receiving it',
        guide:
          'They keep reporting to the Employment Service and must accept suitable work or training it offers, or the benefit can stop. Any work or income must be declared. If the claim is refused they can appeal: check the route and the deadline on btl.gov.il. Then close the procedure.',
      },
    ],
    notes:
      'Only Bituach Leumi decides the right and the amount. Check periods, amounts and deadlines on btl.gov.il: do not state them from memory.',
  },
];
