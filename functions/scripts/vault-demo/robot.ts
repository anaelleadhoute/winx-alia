/**
 * The robot: buys an approved order on the demo shop's website, in a real Chrome window, like a customer.
 *
 * Safety: it can only open the demo shop (every other address is blocked), and it types the card only if the
 * shop's total is exactly the one the user approved. To use it on a real shop, get that shop's permission
 * first, and take the card from a certified vault (WA-52).
 */
import { chromium } from 'playwright-core';
import { CardDetails } from './vault';
import { shekels } from './shop';

export interface RobotOrder {
  lines: { id: string; name: string; quantity: number }[];
  total: number;
}
export type Outcome = 'paid' | 'declined' | 'price changed' | 'failed';

export async function buyWithRobot(
  shopUrl: string,
  order: RobotOrder,
  card: CardDetails,
  options: { headless?: boolean; slowMo?: number } = {},
): Promise<Outcome> {
  if (new URL(shopUrl).hostname !== '127.0.0.1') throw new Error('the robot only works on the demo shop');
  const browser = await chromium.launch({ channel: 'chrome', headless: options.headless ?? false, slowMo: options.slowMo ?? 400 });
  let submitted = false;
  try {
    const context = await browser.newContext();
    await context.route('**/*', (route) => (new URL(route.request().url()).origin === new URL(shopUrl).origin ? route.continue() : route.abort()));
    const page = await context.newPage();
    page.setDefaultTimeout(10000);

    for (const line of order.lines) {
      await page.goto(shopUrl);
      await page.fill('input[name=q]', line.name);
      await page.click('text="Search"');
      await page.fill(`form#${line.id} input[name=quantity]`, String(line.quantity));
      await page.click(`form#${line.id} button`);
    }
    if ((await page.textContent('#total'))?.trim() !== shekels(order.total)) return 'price changed';

    await page.fill('input[name=number]', card.number);
    await page.fill('input[name=expiry]', card.expiry);
    await page.fill('input[name=cvv]', card.cvv);
    submitted = true;
    await page.click('#pay');
    const outcome = await page.getAttribute('#result', 'data-status');
    if (!options.headless) await page.waitForTimeout(2500); // let the user see the result
    return outcome === 'paid' ? 'paid' : 'declined';
  } catch (err) {
    if (submitted) throw new Error('unknown result'); // Pay was clicked: never claim it failed
    return 'failed';
  } finally {
    await browser.close();
  }
}
