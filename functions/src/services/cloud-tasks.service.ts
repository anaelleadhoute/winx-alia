import { CloudTasksClient } from '@google-cloud/tasks';
import { WaMessage } from '../models/meta-messages';
import { PdfJobPayload } from '../models/pdf-job';

export type WorkerPayload = WaMessage | PdfJobPayload;

const client = new CloudTasksClient();

/**
 * Enqueues the raw WhatsApp webhook body as a Cloud Tasks job.
 * The worker endpoint will receive this body and run the full processing pipeline.
 */
export async function enqueueWebhookJob(webhookBody: WorkerPayload): Promise<void> {
  const project = process.env.GCP_PROJECT_ID!;
  const location = process.env.CLOUD_TASKS_LOCATION!;
  const queue = process.env.CLOUD_TASKS_QUEUE!;
  const workerUrl = process.env.WORKER_URL!;
  const secret = process.env.WORKER_SECRET!;

  await client.createTask({
    parent: client.queuePath(project, location, queue),
    task: {
      httpRequest: {
        httpMethod: 'POST',
        url: workerUrl,
        headers: {
          'Content-Type': 'application/json',
          'X-Worker-Token': secret,
        },
        // Cloud Tasks requires the body as a base64-encoded string
        body: Buffer.from(JSON.stringify(webhookBody)).toString('base64'),
      },
    },
  });
}
